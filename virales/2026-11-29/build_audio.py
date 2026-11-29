#!/usr/bin/env python3
"""Virales 29/11/2026 — 3 shorts. p1: las tortugas laúd que eligieron Ecuador  p2: caños de PVC convertidos en aceite de motor  p3: LAP1-B, la galaxia casi pura del James Webb"""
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

# ================================================================ P1 — el mensaje que atravesó una pared usando gravedad
def sonar_ping(): return reverb(tone(980, 1.6, .4, ((2, .12),)) * .6, 3.0, .6, seed=33)
def whale(d=2.2):
    t = np.arange(int(d * SR)) / SR; f = 300 + 180 * np.sin(np.pi * t / d) + 20 * np.sin(t * 9)
    y = sum(np.sin(2 * np.pi * k * np.cumsum(f) / SR) / k for k in (1, 2, 3))
    return reverb(bp(y * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .5) * .3, 150, 2500), 2.6, .55, seed=34)
def crumble(): return reverb(add(nb(1.2, 80, 1500, .4, .9), tone(55, .9, .3) * .7), 1.4, .35, seed=35)
def drone_air(d): return lp(sfx_whoosh(d), 900) * .9


# ================================================================ P1 — las tortugas laúd que eligieron Ecuador
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(seawaves(1.6), 0.0, .6)
    L('h1', 'N', "Una tortuga gigante en peligro... encontró playas nuevas para salvar a su especie.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('q1', 'N', "Es la tortuga laúd, la más grande del mundo. En el Pacífico este, su población cayó más de un noventa por ciento desde los años ochenta.", gap=0.1,
             show="Es la tortuga laúd, la más grande del mundo. En el Pacífico este, su población cayó más de un 90% desde los años 80.")
    tl.marks['who'] = a; S(ticks(1.6, 12), b - 2.4, .3); S(stamp(), b - .5, .45)
    a, b = L('q2', 'N', "Siempre anidaban en México y Costa Rica. Ahora aparecen nidos en Ecuador, a más de mil seiscientos kilómetros.", gap=0.35,
             show="Siempre anidaban en México y Costa Rica. Ahora aparecen nidos en Ecuador, a más de 1.600 kilómetros.")
    tl.marks['where'] = a; S(whoosh_low(), b - 1.8, .45)
    a, b = L('q3', 'N', "Lo cuenta un estudio de la Universidad Simon Fraser, de Canadá, con más de cuarenta y cinco años de datos.", gap=0.35,
             show="Lo cuenta un estudio de la Universidad Simon Fraser, de Canadá, con más de 45 años de datos.")
    tl.marks['study'] = a; S(beep_tx(), b - 1.0, .35)
    a, b = L('q4', 'N', "La protagonista es Bella. En su primer intento, las luces de la calle la confundieron... y se volvió al mar.", gap=0.35)
    tl.marks['bella'] = a; S(zap(), a + 3.2, .35)
    a, b = L('q5', 'N', "Dos noches después eligió una playa oscura. En la temporada puso ciento cuarenta y seis huevos... y nacieron ciento treinta y cuatro tortuguitas.", gap=0.35,
             show="Dos noches después eligió una playa oscura. En la temporada puso 146 huevos... y nacieron 134 tortuguitas.")
    tl.marks['eggs'] = a; S(ticks(1.8, 14), b - 2.6, .3); S(chime(), b - .6, .4)
    a, b = L('q6', 'N', "¿Por qué Ecuador? Sus costas son más frescas, y en los años de La Niña hubo más nidos.", gap=0.35)
    tl.marks['why'] = a; S(bubbles(1.4), a + .6, .3)
    a, b = L('q7', 'N', "Pero ojo: sin protección, podrían desaparecer del Pacífico este en sesenta años.", gap=0.4,
             show="Pero ojo: sin protección, podrían desaparecer del Pacífico este en 60 años.")
    tl.marks['pub'] = a; S(stamp(), a + 3.0, .45)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Apagarías las luces de tu playa por ellas?", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'ocean', extra=[(0, st(waves(dur, seed=9)) * .6, 1.0)])

# ================================================================ P2 — caños de PVC convertidos en aceite de motor
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(clank(), 0.05, .6)
    L('h1', 'N', "Ese caño viejo de plástico... lo pueden convertir en aceite para motores.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('n1', 'N', "Lo lograron químicos de Virginia Tech, en Estados Unidos, y salió en la revista Nature.", gap=0.1)
    tl.marks['who'] = a; S(chime(), b - 1.2, .35)
    a, b = L('n2', 'N', "Usaron PVC: el plástico de los caños, de los marcos de ventanas... y de las tarjetas de crédito vencidas.", gap=0.35)
    tl.marks['pvc'] = a; S(clank(), a + 2.0, .4); S(clank(), b - 1.0, .35)
    a, b = L('n3', 'N', "La receta: PVC en un solvente, cloruro de aluminio y unas moléculas llamadas alfa olefinas. Y a calentar: setenta grados, durante tres horas.", gap=0.35,
             show="La receta: PVC en un solvente, cloruro de aluminio y unas moléculas llamadas alfa-olefinas. Y a calentar: 70 °C, durante 3 horas.")
    tl.marks['how'] = a; S(bubbles(2.0, seed=6), b - 2.6, .35); S(ticks(1.4, 12), b - 1.8, .3)
    a, b = L('n4', 'N', "Y salió un aceite espeso: polialfaolefina, la base de los aceites sintéticos para motores.", gap=0.35)
    tl.marks['oil'] = a; S(stamp(), b - .5, .5)
    a, b = L('n5', 'N', "Lo curioso: el primer intento salió mal. Les quedó una cosa blanda y pegajosa.", gap=0.35)
    tl.marks['fail'] = a; S(hum_off(), b - 1.2, .45)
    a, b = L('n6', 'N', "El truco fue romper las cadenas larguísimas del plástico en pedazos más chicos. Ahí apareció el lubricante.", gap=0.35)
    tl.marks['trick'] = a; S(zap(), a + 2.6, .4); S(stamp(), b - .5, .45)
    a, b = L('n7', 'N', "Lo probaron con equipos de Texas y de Caltech. Conclusión: se puede hacer lubricante de alto rendimiento... con basura plástica.", gap=0.4)
    tl.marks['pub'] = a; S(chime(), b - 1.2, .4)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Le pondrías a tu auto aceite hecho con caños viejos?", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'synth', extra=[(0, hum_lift(dur) * .25, 1.0)])

# ================================================================ P3 — LAP1-B, la galaxia casi pura
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(streak(), 0.05, .5)
    L('h1', 'N', "El James Webb encontró una galaxia casi pura... como las primeras del universo.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('g1', 'N', "Se llama LAP uno B. La vemos como era unos ochocientos millones de años después del Big Bang.", gap=0.1,
             show="Se llama LAP1-B. La vemos como era unos 800 millones de años después del Big Bang.")
    tl.marks['who'] = a; S(ticks(1.6, 14), b - 2.2, .3)
    a, b = L('g2', 'N', "Es tan débil que solo se ve gracias a una lupa natural: un cúmulo de galaxias que curva su luz y la agranda unas cien veces.", gap=0.35,
             show="Es tan débil que solo se ve gracias a una lupa natural: un cúmulo de galaxias que curva su luz y la agranda unas 100 veces.")
    tl.marks['lens'] = a; S(whoosh_low(), a + 2.6, .45); S(stamp(), b - .5, .45)
    a, b = L('g3', 'N', "Y aun así, hubo que observarla más de treinta horas.", gap=0.35,
             show="Y aun así, hubo que observarla más de 30 horas.")
    tl.marks['hours'] = a; S(ticks(1.4, 10), a + .6, .3)
    a, b = L('g4', 'N', "Lo increíble: casi no tiene oxígeno. Apenas una doscientos cuarentava parte del que tiene el Sol.", gap=0.35,
             show="Lo increíble: casi no tiene oxígeno. Apenas 1/240 del que tiene el Sol.")
    tl.marks['oxy'] = a; S(stamp(), b - .5, .5)
    a, b = L('g5', 'N', "Es la galaxia con estrellas nacientes más primitiva encontrada hasta ahora. Los elementos pesados se fabrican dentro de las estrellas... y ahí casi no hay.", gap=0.35)
    tl.marks['why'] = a; S(zap(), b - 1.4, .4)
    a, b = L('g6', 'N', "Y todas sus estrellas juntas pesan menos de tres mil trescientos soles. Para una galaxia... es casi nada.", gap=0.35,
             show="Y todas sus estrellas juntas pesan menos de 3.300 soles. Para una galaxia... es casi nada.")
    tl.marks['mass'] = a; S(ticks(1.6, 14), a + 1.2, .3); S(boom(), b - 1.2, .3)
    a, b = L('g7', 'N', "El estudio lo lideró la Universidad de Kanazawa, en Japón, y salió en la revista Nature.", gap=0.4)
    tl.marks['pub'] = a; S(chime(), b - 1.2, .4)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Te gustaría viajar al universo bebé?", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'space', extra=[(0, st(engine(dur, f0=38.0, seed=93)) * .1, 1.0)])

if __name__ == "__main__":
    {"1": part1, "2": part2, "3": part3}[sys.argv[1]]()
