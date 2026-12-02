#!/usr/bin/env python3
"""Virales 02/12/2026 — 3 shorts. p1: súper El Niño  p2: súper hielo (BioPykrete)  p3: Gaia DR4, el mapa de estrellas más grande"""
import sys
from audio_core import *

VO.update({
 'N':  ('es-UY-MateoNeural', '+20%', '+0Hz', 'dry', 1.0, 'n'),
 'NQ': ('es-UY-MateoNeural', '+4%', '+2Hz', 'dry', 1.0, 'q'),
})

def saw(f, d, det=0.0):
    t = np.arange(int(d * SR)) / SR; y = np.zeros_like(t)
    for k in (1, 1.003 + det, 0.997 - det):
        y += 2 * ((t * f * k) % 1) - 1
    return y / 3
def sine_pad(f, d):
    t = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.002 * t) + .25 * np.sin(2 * np.pi * f * 3.01 * t)) / 1.75
def place(o, x, at, g=1.0):
    n = len(o); s = int(at * SR)
    if s >= n: return
    e = min(n, s + len(x)); o[s:e] += st(x)[:e - s] * g

def music(dur, style, seed=0):
    n = int(dur * SR); o = np.zeros((n, 2))
    if style == 'ocean':   # slow, deep, mysterious: soft pads + sonar pings
        bpm = 70; prog = [(110.0, (220.0, 261.6, 329.6)), (87.3, (174.6, 220.0, 261.6)), (98.0, (196.0, 246.9, 293.7)), (82.4, (164.8, 207.7, 246.9))]
    elif style == 'desert':
        bpm = 96; prog = [(146.8, (293.7, 349.2, 440.0)), (130.8, (261.6, 329.6, 392.0)), (116.5, (233.1, 293.7, 349.2)), (130.8, (261.6, 311.1, 392.0))]
    else:
        bpm = 100; prog = [(130.8, (261.6, 311.1, 392.0)), (103.8, (207.7, 261.6, 311.1)), (116.5, (233.1, 293.7, 349.2)), (98.0, (196.0, 246.9, 293.7))]
    beat = 60 / bpm; bar = 4 * beat; t0 = 0.0; i = 0
    while t0 < dur:
        root, ch = prog[i % 4]
        if style == 'ocean':
            pad = sum(sine_pad(f / 2, bar + .8) for f in ch) / 3; pad = lp(pad, 900)
        else:
            pad = sum(saw(f, bar + .3) for f in ch) / 3; pad = lp(pad, 1800 if style == 'space' else 1300)
        L = len(pad); env = np.minimum(1, np.arange(L) / (.4 * SR)) * np.minimum(1, (L - np.arange(L)) / (.5 * SR))
        place(o, pad * env, t0, .24)
        if style == 'ocean':
            bn = lp(sine_pad(root / 2, bar), 300) * env_exp(int(bar * SR), 1.2); place(o, bn, t0, .35)
            place(o, reverb(tone(1568, 1.2, .25) * .5, 2.5, .6, seed=21 + i), t0 + beat * 2, .25)
        elif style == 'desert':
            for b8 in range(8):
                bt = t0 + b8 * beat / 2
                if b8 in (0, 3, 6): place(o, lp(saw(root / 2, beat * .4), 600) * env_exp(int(beat * .4 * SR), .1), bt, .38)
            scale = [293.7, 349.2, 392.0, 440.0, 523.3, 587.3]
            r = np.random.default_rng(seed + i)
            for b8 in range(8):
                if r.random() < .55:
                    f = scale[r.integers(len(scale))]; pl = tone(f, .5, .12, ((2, .4), (3, .2))) * .3
                    place(o, pl, t0 + b8 * beat / 2, .5)
        else:
            for b16 in range(16):
                f = ch[b16 % 3] * (2 if b16 % 8 >= 4 else 1); ar = lp(saw(f, beat / 4 * .9), 2500) * env_exp(int(beat / 4 * .9 * SR), .06)
                place(o, ar, t0 + b16 * beat / 4, .12)
            for b8 in range(8):
                place(o, lp(saw(root / 2, beat / 2 * .9), 450) * env_exp(int(beat / 2 * .9 * SR), .12), t0 + b8 * beat / 2, .32)
        t0 += bar; i += 1
    # percussion
    b = 0
    while b * beat < dur:
        tt = b * beat
        if style == 'desert':
            dk = add(tone(80, .4, .12) * 1.1, nb(.06, 400, 2500, .015, .4))
            tk = add(tone(320, .2, .04) * .5, nb(.08, 1500, 6000, .02, .5))
            place(o, dk, tt, .5 if b % 2 == 0 else .3); place(o, tk, tt + beat * .5, .3); place(o, tk, tt + beat * .75, .18)
        elif style == 'space':
            place(o, add(tone(52, .4, .1) * 1.2, nb(.05, 1500, 5000, .01, .3)), tt, .5)
            place(o, nb(.06, 6000, 14000, .015, .25), tt + beat / 2, .45)
            if b % 2 == 1: place(o, add(nb(.25, 900, 6000, .07, .6), tone(190, .2, .05) * .3), tt, .3)
        b += 1
    return reverb(o, 2.4 if style == 'ocean' else 1.3, .3 if style == 'ocean' else .18, dark=4000, seed=12)

def boom(): return reverb(add(tone(48, 1.6, .5) * 1.2, nb(.5, 60, 900, .18, .6)), 1.5, .3, seed=13)
def stamp(): return reverb(add(tone(70, .5, .08) * 1.3, nb(.12, 200, 3000, .03, .9)), .6, .2, seed=14)
def ticks(d, rate=14):
    o = np.zeros(int(d * SR)); k = st(sfx_beep(2400, .02, .25))[:, 0]
    for i in range(int(d * rate)):
        s = int(i / rate * SR); o[s:s + len(k)] += k[:len(o) - s]
    return o
def sonar(): return reverb(tone(1240, 1.4, .35, ((2, .15),)) * .7, 2.8, .55, seed=16)
def bubbles(d, seed=4):
    r = np.random.default_rng(seed); o = np.zeros(int(d * SR))
    for i in range(int(d * 9)):
        f = r.uniform(500, 1400); dd = r.uniform(.04, .09); t = np.arange(int(dd * SR)) / SR
        b = np.sin(2 * np.pi * (f + 3000 * t) * t) * np.exp(-t / (dd / 3)) * r.uniform(.2, .5)
        s = int(r.uniform(0, d - .1) * SR); o[s:s + len(b)] += b
    return reverb(o, 1.2, .4, seed=17)
def chime(): return sfx_ding(1760, 2, gap=.12, g=.4)
def splash():
    return reverb(add(nb(.9, 300, 5000, .25, .7), tone(90, .4, .1) * .5), 1.0, .3, seed=18)
def wind_s(d): return wind(d, seed=88, f=700)
def whoosh_low(): return lp(sfx_whoosh(1.0), 1200) * 1.4

def bed(tl, dur, style, extra=()):
    mk = tl.marks
    mu = music(dur + 1, style)[:int(dur * SR)]
    g = envelope(dur, [(0, .45), (mk['title'] - .05, .45), (mk['title'], 1.0), (mk['endcard'], 1.0), (dur - .6, 0.0), (dur, 0.0)])
    mixdown(tl, dur, [(0, mu * g, 1.0), *extra])

def hum_off(): return reverb(add(tone(55, 1.2, .5) * .8, nb(.4, 80, 900, .15, .5)), 1.2, .3, seed=19)
def zap(): return reverb(add(nb(.18, 2000, 9000, .04, .7), tone(1800, .12, .03) * .3), .5, .2, seed=20)
def streak(): return reverb(lp(sfx_whoosh(.5), 4000) * .9, 1.6, .4, seed=22)
def caw():
    t = np.arange(int(.32 * SR)) / SR; f = 620 - 260 * t / .32
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .25 + np.sin(4 * np.pi * np.cumsum(f) / SR) * .3
    return reverb(bp(y * np.minimum(1, t / .02) * np.exp(-t / .16), 400, 3000), .8, .25, seed=23)
def squeak():
    t = np.arange(int(.18 * SR)) / SR; f = 2600 + 900 * np.sin(t * 40)
    return reverb(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .01) * np.exp(-t / .07) * .35, .6, .25, seed=24)
def blast(): return reverb(add(tone(36, 2.4, .9) * 1.4, nb(1.2, 40, 1400, .5, .8)), 2.4, .4, seed=25)

def cricket(d, seed=31):
    r = np.random.default_rng(seed); o = np.zeros(int(d * SR))
    for i in range(int(d * 2.2)):
        s = int(r.uniform(0, max(.1, d - .3)) * SR)
        for k in range(3):
            t = np.arange(int(.03 * SR)) / SR; b = np.sin(2 * np.pi * 4300 * t) * np.exp(-t / .01) * .12
            ss_ = s + int(k * .05 * SR); o[ss_:ss_ + len(b)] += b[:max(0, len(o) - ss_)]
    return o
def birdcall():
    t = np.arange(int(.5 * SR)) / SR; f = 900 + 500 * np.sin(t * 30) * np.exp(-t * 3)
    return reverb(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .02) * np.exp(-t / .2) * .4, 1.0, .3, seed=26)
def waves(d, seed=5):
    n = int(d * SR); x = nb(d, 150, 1800, d / 2, .6)[:n] if False else None
    r = np.random.default_rng(seed); w = r.standard_normal(n); w = lp(w, 900) * .5
    env = .5 + .5 * np.sin(np.arange(n) / SR * 2 * np.pi / 6.0) ** 2
    return w * env * .5

def croak():
    t = np.arange(int(.22 * SR)) / SR; f = 420 + 80 * np.sin(t * 60)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (.5 + .5 * np.sin(2 * np.pi * 38 * t))
    return reverb(bp(y * np.minimum(1, t / .01) * np.exp(-t / .09) * .3, 300, 2200), .9, .3, seed=27)
def frogs(d, seed=41):
    r = np.random.default_rng(seed); o = np.zeros((int(d * SR), 2))
    for i in range(int(d * .8)):
        place(o, croak(), r.uniform(0, max(.1, d - .4)), r.uniform(.15, .35))
    return o
def howl():
    t = np.arange(int(1.6 * SR)) / SR; f = 160 + 90 * np.sin(np.pi * t / 1.6) + 6 * np.sin(t * 30)
    y = sum(np.sin(2 * np.pi * k * np.cumsum(f) / SR) / k for k in (1, 2, 3, 4))
    return reverb(bp(y * np.minimum(1, t / .2) * np.minimum(1, (1.6 - t) / .4) * .35, 120, 1800), 2.2, .5, seed=28)

def beep_tx():
    return sfx_ding(1320, 2, gap=.09, g=.35)
def radio(d, seed=7):
    r = np.random.default_rng(seed); n = int(d * SR); w = bp(r.standard_normal(n), 900, 3500) * .12
    return w * (.6 + .4 * np.sin(np.arange(n) / SR * 2 * np.pi * 3) ** 2)
def seawaves(d): return waves(d, seed=9)



def hum_lift(d): return st(lp(engine(d, f0=48.0, seed=95), 700)) * .5
def clank(): return reverb(add(tone(180, .35, .06) * .8, nb(.15, 800, 5000, .03, .8), tone(95, .5, .12) * .6), .8, .25, seed=29)


def rattle(d=1.2):
    n = int(d * SR); r = np.random.default_rng(51); w = bp(r.standard_normal(n), 3000, 9000)
    t = np.arange(n) / SR; env = (.5 + .5 * np.sign(np.sin(2 * np.pi * 45 * t))) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .2)
    return w * env * .35
def crackle(d, seed=61):
    r = np.random.default_rng(seed); o = np.zeros(int(d * SR))
    for i in range(int(d * 14)):
        s = int(r.uniform(0, d - .05) * SR); k = nb(.02, 1500, 7000, .005, r.uniform(.2, .6))
        o[s:s + len(k)] += k[:len(o) - s]
    r2 = np.random.default_rng(seed + 1); rum = lp(r2.standard_normal(len(o)), 300) * .25
    return o * .5 + rum
def peck(): return reverb(add(tone(900, .06, .015) * .6, nb(.04, 2000, 6000, .01, .6)), .3, .15, seed=62)
def clink(): return reverb(add(tone(2300, .4, .12, ((2.7, .3),)) * .4, nb(.03, 3000, 9000, .008, .4)), .9, .3, seed=63)


def march(dur, seed=3):
    """Marcha original: bombo en 1 y 3, redoblante en 2 y 4 con redobles, bronces sintéticos en acordes mayores."""
    n = int(dur * SR); o = np.zeros((n, 2)); bpm = 116; beat = 60 / bpm; bar = 4 * beat
    prog = [(130.8, (261.6, 329.6, 392.0)), (174.6, (349.2, 440.0, 523.3)), (196.0, (392.0, 493.9, 587.3)), (130.8, (261.6, 329.6, 392.0))]
    t0 = 0.0; i = 0
    while t0 < dur:
        root, ch = prog[i % 4]
        for k, b4 in enumerate((0, 1.5, 2, 3)):
            d = beat * (.45 if k != 1 else .4)
            br = sum(saw(f, d, .002) for f in ch) / 3; br = lp(br, 2600) * np.minimum(1, np.arange(len(br)) / (.01 * SR)) * env_exp(len(br), .25)
            place(o, br, t0 + b4 * beat, .16)
        for b8 in range(8):
            f = root / 2 if b8 % 2 == 0 else root * .75
            place(o, lp(saw(f, beat / 2 * .8), 500) * env_exp(int(beat / 2 * .8 * SR), .12), t0 + b8 * beat / 2, .3)
        t0 += bar; i += 1
    b = 0
    while b * beat < dur:
        tt = b * beat
        if b % 2 == 0: place(o, add(tone(58, .4, .12) * 1.3, nb(.05, 200, 1500, .015, .3)), tt, .55)
        else: place(o, add(nb(.18, 900, 7000, .05, .8), tone(210, .1, .03) * .4), tt, .4)
        if b % 8 == 7:
            for r in range(6): place(o, nb(.06, 1200, 7000, .02, .5), tt + r * beat / 6, .22)
        b += 1
    return reverb(o, 1.2, .2, dark=5000, seed=12)

def bed2(tl, dur, mu, extra=()):
    mk = tl.marks; mu = mu[:int(dur * SR)]
    g = envelope(dur, [(0, .45), (mk['title'] - .05, .45), (mk['title'], 1.0), (mk['endcard'], 1.0), (dur - .6, 0.0), (dur, 0.0)])
    mixdown(tl, dur, [(0, mu * g, 1.0), *extra])

def rocket(d=2.4):
    n = int(d * SR); r = np.random.default_rng(71); w = lp(r.standard_normal(n), 900) * np.minimum(1, np.arange(n) / (.4 * SR)) * np.minimum(1, (n - np.arange(n)) / (.8 * SR))
    return reverb(add(w * .9, tone(42, d, d) * .6), 1.4, .3, seed=72)
def spark(): return reverb(add(nb(.08, 3000, 11000, .02, .7), tone(2600, .1, .03) * .25), .7, .3, seed=73)

def drip(): return reverb(tone(1900, .18, .04) * .5, 1.4, .45, seed=91)
def crack(): return reverb(add(nb(.25, 1500, 9000, .03, .9), tone(140, .3, .08) * .6), 1.0, .3, seed=92)
def thud(): return reverb(add(tone(60, .6, .15) * 1.2, nb(.1, 100, 900, .03, .5)), .8, .25, seed=93)

# ================================================================ P1 — súper El Niño
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sonar(), 0.05, .5)
    L('h1', 'N', "Se está formando un súper El Niño... y podría ser el más fuerte en más de setenta y cinco años.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('e1', 'N', "El Niño es cuando el agua del Pacífico, frente a Ecuador y Perú, se calienta más de lo normal... y le cambia el clima a medio planeta.", gap=0.1)
    tl.marks['what'] = a; S(chime(), b - 1.0, .35)
    a, b = L('e2', 'N', "En octubre, en partes del Pacífico, el mar llegó a estar cuatro grados por encima de su promedio.", gap=0.35,
             show="En octubre, en partes del Pacífico, el mar llegó a estar 4 °C por encima de su promedio.")
    tl.marks['hot'] = a; S(ticks(1.6, 12), a + 1.6, .3); S(stamp(), b - .5, .45)
    a, b = L('e3', 'N', "La Real Sociedad Meteorológica británica calcula un ochenta y tres por ciento de chance de que supere al más fuerte desde mil novecientos cincuenta.", gap=0.35,
             show="La Real Sociedad Meteorológica británica calcula un 83% de chance de que supere al más fuerte desde 1950.")
    tl.marks['odds'] = a; S(ticks(1.4, 12), a + 2.6, .3); S(stamp(), b - .4, .5)
    a, b = L('e4', 'N', "Y un estudio en la revista Science, con corales de Galápagos, encontró que los Niños de las últimas cuatro décadas son casi un cuarenta por ciento más fuertes que antes de la era industrial.", gap=0.35,
             show="Y un estudio en la revista Science, con corales de Galápagos, encontró que los Niños de las últimas cuatro décadas son casi un 40% más fuertes que antes de la era industrial.")
    tl.marks['coral'] = a; S(bubbles(2.0), a + 2.4, .35); S(chime(), b - .8, .35)
    a, b = L('e5', 'N', "¿Qué significa? Que dos mil veintisiete muy probablemente sea el año más caluroso jamás medido.", gap=0.35,
             show="¿Qué significa? Que 2027 muy probablemente sea el año más caluroso jamás medido.")
    tl.marks['year'] = a; S(boom(), b - .6, .45)
    a, b = L('e6', 'N', "En el oeste de Sudamérica suele traer lluvias fuertes. Y en el norte de Latinoamérica, más riesgo de sequía.", gap=0.35)
    tl.marks['rain'] = a; S(whoosh_low(), a + .8, .35)
    a, b = L('e7', 'N', "Y no se va rápido: un noventa y siete por ciento de chance de que siga entre febrero y abril.", gap=0.4,
             show="Y no se va rápido: un 97% de chance de que siga entre febrero y abril.")
    tl.marks['last'] = a; S(stamp(), b - .4, .5)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Notaste el clima más raro este año?", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'ocean', extra=[(0, st(waves(dur)) * .35, 1.0)])

# ================================================================ P2 — súper hielo
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(crack(), 0.05, .6)
    L('h1', 'N', "Unos científicos hicieron un hielo... casi tan fuerte como el hormigón.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('i1', 'N', "La idea viene de la Segunda Guerra Mundial: el inventor británico Geoffrey Pyke propuso mezclar hielo con aserrín.", gap=0.1)
    tl.marks['ww2'] = a; S(stamp(), b - .5, .4)
    a, b = L('i2', 'N', "Lo llamaron pykrete: más o menos catorce por ciento de aserrín y ochenta y seis de hielo.", gap=0.35,
             show="Lo llamaron pykrete: más o menos 14% de aserrín y 86% de hielo.")
    tl.marks['mix'] = a; S(ticks(1.2, 10), a + 1.8, .3)
    a, b = L('i3', 'N', "Hasta soñaron con un barco portaaviones gigante hecho de esto: el proyecto Habakkuk. Nunca se construyó.", gap=0.35)
    tl.marks['ship'] = a; S(whoosh_low(), a + .6, .4); S(stamp(), b - .4, .5)
    a, b = L('i4', 'N', "En pruebas de mil novecientos cuarenta y tres aguantaba más del doble de presión que el hielo común... pero el hormigón seguía ganando.", gap=0.35,
             show="En pruebas de 1943 aguantaba más del doble de presión que el hielo común... pero el hormigón seguía ganando.")
    tl.marks['test'] = a; S(ticks(1.6, 14), a + 2.0, .3); S(thud(), b - .6, .5)
    a, b = L('i5', 'N', "Ahora, en la Universidad Hebrea de Jerusalén, sumaron nanocristales de celulosa, que salen de las plantas, y una proteína diseñada que pega el hielo con la celulosa.", gap=0.35)
    tl.marks['new'] = a; S(spark(), a + 3.0, .4); S(chime(), b - .8, .35)
    a, b = L('i6', 'N', "Resultado: diez veces más resistente a la compresión que el hielo puro, cerca del hormigón común... y absorbe unas setenta veces más energía antes de romperse.", gap=0.35)
    tl.marks['res'] = a; S(stamp(), a + 2.2, .5); S(ticks(1.4, 14), b - 2.2, .3)
    a, b = L('i7', 'N', "Serviría para construir en el Ártico y la Antártida. Eso sí: por ahora es una prueba de laboratorio.", gap=0.4)
    tl.marks['use'] = a; S(wind_s(2.0) if False else chime(), b - 1.0, .35)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Vivirías en una casa hecha de hielo?", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'ocean', extra=[(0, st(wind(dur, seed=88, f=700)) * .25, 1.0)])

# ================================================================ P3 — Gaia DR4
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(beep_tx(), 0.05, .5)
    L('h1', 'N', "Hoy Europa publica el mapa de estrellas más grande de la historia... hecho por un telescopio que ya está apagado.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('g1', 'N', "Se llama Gaia. Desde dos mil catorce midió la posición, el brillo y el movimiento de las estrellas, a un millón y medio de kilómetros de la Tierra.", gap=0.1,
             show="Se llama Gaia. Desde 2014 midió la posición, el brillo y el movimiento de las estrellas, a 1,5 millones de km de la Tierra.")
    tl.marks['who'] = a; S(chime(), b - 1.0, .35)
    a, b = L('g2', 'N', "Esta cuarta entrega trae unos dos mil millones de estrellas y otros objetos... con un billón y medio de mediciones.", gap=0.35,
             show="Esta cuarta entrega trae unos 2.000 millones de estrellas y otros objetos... con un billón y medio de mediciones.")
    tl.marks['count'] = a; S(ticks(2.0, 16), a + .8, .3); S(stamp(), b - .4, .5)
    a, b = L('g3', 'N', "Son cinco años y medio de datos, y pesan unos cuatrocientos terabytes: unas cuarenta veces más que la entrega anterior.", gap=0.35,
             show="Son 5 años y medio de datos, y pesan unos 400 terabytes: unas 40 veces más que la entrega anterior.")
    tl.marks['size'] = a; S(ticks(1.4, 12), a + 2.6, .3); S(stamp(), b - .4, .5)
    a, b = L('g4', 'N', "Con eso se puede ver cómo se mueve la Vía Láctea... y buscar planetas por cómo hacen tambalear a su estrella.", gap=0.35)
    tl.marks['use'] = a; S(streak(), a + .8, .4); S(zap(), b - 1.2, .3)
    a, b = L('g5', 'N', "Lo loco: Gaia se apagó en marzo de dos mil veinticinco, casi sin combustible, después de durar mucho más que los cinco años planeados.", gap=0.35,
             show="Lo loco: Gaia se apagó en marzo de 2025, casi sin combustible, después de durar mucho más que los 5 años planeados.")
    tl.marks['off'] = a; S(hum_off(), a + 2.0, .45)
    a, b = L('g6', 'N', "La mandaron a una órbita alrededor del Sol, para que quede lejos de la Tierra por lo menos un siglo.", gap=0.35)
    tl.marks['orbit'] = a; S(streak(), a + 1.2, .4)
    a, b = L('g7', 'N', "Y todavía falta la quinta entrega, con todos los datos: se espera para fines de esta década.", gap=0.4)
    tl.marks['next'] = a; S(chime(), b - 1.0, .4)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Cuántas estrellas creés que tiene nuestra galaxia?", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'space', extra=[(0, st(radio(dur)) * .18, 1.0)])

if __name__ == "__main__":
    {"1": part1, "2": part2, "3": part3}[sys.argv[1]]()
