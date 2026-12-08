#!/usr/bin/env python3
"""Virales 08/12/2026 — 3 shorts. p1: el velocirraptor eran cuatro especies  p2: perros que ladran y persiguen ardillas viven más  p3: Tianwen-2 toma muestras de Kamoʻoalewa"""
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

def jingle(dur, seed=5):
    """Música navideña original: campanitas en arpegios mayores, bajo saltarín y cascabeles (nada de melodías existentes)."""
    n = int(dur * SR); o = np.zeros((n, 2)); bpm = 124; beat = 60 / bpm; bar = 4 * beat
    prog = [(130.8, (523.3, 659.3, 784.0)), (110.0, (440.0, 523.3, 659.3)), (174.6, (698.5, 880.0, 1046.5)), (196.0, (784.0, 987.8, 1174.7))]
    r = np.random.default_rng(seed); t0 = 0.0; i = 0
    while t0 < dur:
        root, ch = prog[i % 4]
        pad = sum(sine_pad(f / 2, bar + .4) for f in ch) / 3; L_ = len(pad)
        env = np.minimum(1, np.arange(L_) / (.3 * SR)) * np.minimum(1, (L_ - np.arange(L_)) / (.4 * SR)); place(o, lp(pad, 1500) * env, t0, .2)
        for b8 in range(8):
            if b8 in (0, 2, 4, 6) or r.random() < .4:
                f = ch[(b8 + i) % 3] * (2 if r.random() < .3 else 1)
                place(o, tone(f, .6, .18, ((2.76, .3), (5.4, .12))) * .35, t0 + b8 * beat / 2, .45)
            place(o, lp(saw(root / 2 if b8 % 2 == 0 else root * .75, beat / 2 * .7), 500) * env_exp(int(beat / 2 * .7 * SR), .1), t0 + b8 * beat / 2, .28)
        t0 += bar; i += 1
    b = 0
    while b * beat < dur:
        tt = b * beat
        place(o, add(tone(60, .35, .1) * 1.1, nb(.04, 200, 1500, .01, .3)), tt, .45 if b % 2 == 0 else .0)
        for k in range(2): place(o, nb(.07, 5000, 13000, .02, .5), tt + k * beat / 2 + beat / 4, .22)
        if b % 2 == 1: place(o, add(nb(.2, 1000, 7000, .06, .6), tone(200, .15, .04) * .3), tt, .3)
        b += 1
    return reverb(o, 1.3, .22, dark=6000, seed=12)

def meteor():
    w = lp(sfx_whoosh(.6), 5000); w = w[:, 0] if w.ndim > 1 else w
    return reverb(add(w * .8, tone(1800, .5, .25) * .08), 2.0, .45, seed=81)
def sleigh(d=1.0):
    o = np.zeros(int(d * SR)); r = np.random.default_rng(83)
    for i in range(int(d * 16)):
        s = int(i / 16 * SR); k = add(nb(.05, 5000, 12000, .015, .4), tone(r.uniform(3000, 4200), .06, .02) * .3)
        o[s:s + len(k[:, 0] if k.ndim > 1 else k)] += (k[:, 0] if k.ndim > 1 else k)[:len(o) - s]
    return o

def vinyl(d=1.0):
    r = np.random.default_rng(111); o = np.zeros(int(d * SR))
    for i in range(int(d * 22)):
        s = int(r.uniform(0, d - .02) * SR); k = nb(.008, 2000, 9000, .002, r.uniform(.1, .4)); k = k[:, 0] if k.ndim > 1 else k
        o[s:s + len(k)] += k[:len(o) - s]
    return o
def riser(d=1.2):
    t = np.arange(int(d * SR)) / SR; f = 300 + 1500 * (t / d) ** 2
    return st(np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) * .25) + lp(sfx_whoosh(d), 6000)[:len(t)] * .4

def unlock(): return reverb(add(tone(1400, .25, .05) * .5, nb(.06, 2000, 9000, .015, .8), tone(220, .4, .1) * .7), .9, .3, seed=101)
def dial_clicks(d, rate=9):
    o = np.zeros(int(d * SR)); k = sfx_click(); k = k[:, 0] if k.ndim > 1 else k
    for i in range(int(d * rate)):
        s = int(i / rate * SR); o[s:s + len(k)] += k[:len(o) - s] * .6
    return o
def scan_hum(d): return st(lp(engine(d, f0=90.0, seed=97, rough=.3), 1500)) * .35
def bubbles2(d, seed=4):
    r = np.random.default_rng(seed); o = np.zeros(int(d * SR))
    for i in range(int(d * 5)):
        s = int(r.uniform(0, d - .2) * SR); f = r.uniform(500, 1100); n = int(.12 * SR); tt = np.arange(n) / SR
        b = np.sin(2 * np.pi * (f + 900 * tt / .12) * tt) * np.exp(-tt / .03) * .25; o[s:s + n] += b[:len(o) - s]
    return o

def bark(seed=110):
    d = .22; tt = np.arange(int(d * SR)) / SR; f = 520 - 900 * tt
    b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .07) * .5
    return reverb(add(b, nb(d, 400, 2200, .05, .5)), .5, .2, seed=seed)
def squeak2(): return reverb(tone(2400, .09, .03) * .35, .4, .2, seed=111)
def roar():
    d = 1.4; tt = np.arange(int(d * SR)) / SR; f = 140 + 60 * np.sin(tt * 9)
    b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / .15) * np.exp(-tt / .6) * .5
    return reverb(add(b, nb(d, 150, 1800, .5, .5)), 1.4, .35, seed=112)

# ================================================================ P1 — EL VELOCIRRAPTOR ERAN CUATRO
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(wind_s(1.6), 0.0, .5)
    L('h1', 'N', "Durante cien años creímos que era un solo dinosaurio... y eran cuatro.", gap=0.2,
      show="Durante 100 años creímos que era un solo dinosaurio... y eran cuatro.")
    t = M('title', 0.05); S(roar(), t - .1, .6); S(boom(), t, .7); W(1.0)
    a, b = L('e1', 'N', "Hablamos del velocirraptor. Su primer cráneo apareció en el desierto de Gobi, en Mongolia, en mil novecientos veintitrés.", gap=0.1,
             show="Hablamos del velocirraptor. Su primer cráneo apareció en el desierto de Gobi, en Mongolia, en 1923.")
    tl.marks['who'] = a; S(wind_s(2.6), a, .35)
    a, b = L('e2', 'N', "Y ojo: el de verdad era del tamaño de un coyote... y tenía plumas.", gap=0.35)
    tl.marks['real'] = a; S(sfx_whoosh(), b - 1.0, .5); S(stamp(), b - .3, .45)
    a, b = L('e3', 'N', "Ahora, un estudio en la revista PNAS, liderado por la Universidad Stony Brook y el Museo Americano de Historia Natural, revisó los fósiles.", gap=0.35)
    tl.marks['study'] = a; S(chime(), a + .4, .35)
    a, b = L('e4', 'N', "Usaron un algoritmo que compara huellas del cráneo que no cambian al crecer: por dónde pasan nervios y vasos, y cómo se unen los huesos.", gap=0.35)
    tl.marks['method'] = a; S(scan_hum(3.0), a + .8, .45); S(ticks(1.6, 12), b - 2.0, .25)
    a, b = L('e5', 'N', "Resultado: los fósiles que se llamaban Velociraptor mongoliensis... eran en realidad cuatro especies distintas.", gap=0.35)
    tl.marks['four'] = a; [S(thud(), b - 2.0 + i * .45, .55) for i in range(4)]; S(stamp(), b - .2, .5)
    a, b = L('e6', 'N', "Dos son velocirraptores nuevos: galtuul y djadokhtari. Y el cuarto es otro dinosaurio, bautizado Pterolestes: ladrón de alas.", gap=0.35,
             show="Dos son velocirraptores nuevos: «galtuul» y «djadokhtari». Y el cuarto es otro dinosaurio, bautizado «Pterolestes»: ladrón de alas.")
    tl.marks['names'] = a; S(chime(), a + 2.0, .3); S(sfx_whoosh(), b - 2.2, .45)
    a, b = L('e7', 'N', "Otros expertos piden probar el método con más animales vivos. Y un dato extra: no hay pruebas de que cazaran en manada.", gap=0.35)
    tl.marks['care'] = a; S(sfx_sting(.6), b - 2.0, .35)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Cuál es tu dinosaurio favorito? Comentá.", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'desert', extra=[(0, st(wind_s(dur)) * .12, 1.0)])

# ================================================================ P2 — PERROS QUE LADRAN VIVEN MÁS
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(bark(), 0.05, .6); S(bark(113), .38, .5)
    L('h1', 'N', "¿Tu perro ladra, persigue ardillas y come pasto? Puede ser una buena señal.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .7); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('e1', 'N', "Lo encontró el Dog Aging Project, un estudio de Estados Unidos con más de cuarenta y un mil perros.", gap=0.1,
             show="Lo encontró el «Dog Aging Project», un estudio de Estados Unidos con más de 41.000 perros.")
    tl.marks['who'] = a; S(ticks(1.8, 16), a + 2.2, .3); S(stamp(), b - .4, .45)
    a, b = L('e2', 'N', "Sus dueños respondieron encuestas con más de ochocientas preguntas: salud, actividad, comportamiento, ambiente y comida.", gap=0.35,
             show="Sus dueños respondieron encuestas con más de 800 preguntas: salud, actividad, comportamiento, ambiente y comida.")
    tl.marks['survey'] = a; [S(sfx_click(), a + 2.6 + i * .5, .5) for i in range(5)]
    a, b = L('e3', 'N', "De todo eso, setenta y dos factores aparecieron asociados a cuánto vive un perro.", gap=0.35,
             show="De todo eso, 72 factores aparecieron asociados a cuánto vive un perro.")
    tl.marks['f72'] = a; S(ticks(1.4, 14), a + .6, .3); S(chime(), b - .5, .35)
    a, b = L('e4', 'N', "Y entre los que vivían más, aparecían los que ladran, los que persiguen ardillas... y los que comen pasto.", gap=0.35)
    tl.marks['habits'] = a; S(bark(114), a + 2.6, .5); S(squeak2(), a + 3.8, .5); S(sfx_click(), b - .8, .5)
    a, b = L('e5', 'N', "También se confirmó lo conocido: los perros chicos, los mestizos y las hembras viven un poco más.", gap=0.35)
    tl.marks['known'] = a; [S(sfx_beep(1200 + i * 200, .08, .3), a + 2.6 + i * .7, .5) for i in range(3)]
    a, b = L('e6', 'N', "Y algo sorprendente: en los estados donde mueren más perros... también muere más gente.", gap=0.35)
    tl.marks['states'] = a; S(sfx_sting(.6), b - .8, .35)
    a, b = L('e7', 'N', "Ojo: es una asociación, no una causa. Darle pasto no lo hace vivir más. Esas mañas parecen ser señales de un perro sano.", gap=0.35)
    tl.marks['care'] = a; S(chime(), b - .6, .35)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Cuál es la manía más rara de tu perro? Comentá.", gap=0.15)
    W(1.6); dur = tl.t
    bed2(tl, dur, march(dur + 1) * .8, extra=[(0, st(birdcall()) * .2, 1.0)])

# ================================================================ P3 — TIANWEN-2 Y KAMOʻOALEWA
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sonar(), 0.0, .5)
    L('h1', 'N', "China acaba de tocar una roca que podría ser un pedazo perdido de la Luna.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('e1', 'N', "Se llama Kamoalewa: un asteroide de unos veintisiete metros... más o menos lo que mide una cancha de básquet.", gap=0.1,
             show="Se llama Kamoʻoalewa: un asteroide de unos 27 metros... más o menos lo que mide una cancha de básquet.")
    tl.marks['who'] = a; S(ticks(1.4, 14), a + 2.6, .3); S(stamp(), b - .4, .4)
    a, b = L('e2', 'N', "Es un cuasisatélite: gira alrededor del Sol, pero su órbita lo mantiene tan cerca nuestro que parece acompañar a la Tierra.", gap=0.35)
    tl.marks['orbit'] = a; S(sonar(), a + 1.5, .35)
    a, b = L('e3', 'N', "Hasta ahí viajó la sonda china Tianwen dos, lanzada en mayo de dos mil veinticinco. Recorrió unos mil millones de kilómetros.", gap=0.35,
             show="Hasta ahí viajó la sonda china Tianwen-2, lanzada en mayo de 2025. Recorrió unos 1.000 millones de kilómetros.")
    tl.marks['probe'] = a; S(rocket(2.0), a + .3, .4); S(ticks(1.8, 16), b - 2.2, .3)
    a, b = L('e4', 'N', "Y a principios de diciembre bajó hasta la superficie y juntó material con cepillos y un chorro de gas a alta velocidad.", gap=0.35)
    tl.marks['grab'] = a; S(hum_lift(3.0), a + .5, .5); S(spark(), b - 1.6, .5); S(crack(), b - 1.0, .4)
    a, b = L('e5', 'N', "Así, China se volvió el tercer país en tomar muestras de un asteroide, después de Estados Unidos y Japón.", gap=0.35)
    tl.marks['third'] = a; [S(sfx_ding(1318 + i * 220, 1, g=.35), b - 2.6 + i * .7, .6) for i in range(3)]
    a, b = L('e6', 'N', "¿Por qué importa? Algunos científicos creen que esta roca salió despedida de la Luna por un choque antiguo... quizás desde el cráter Giordano Bruno.", gap=0.35)
    tl.marks['moon'] = a; S(blast(), a + 3.6, .4)
    a, b = L('e7', 'N', "Las muestras llegarían a la Tierra en abril de dos mil veintisiete. Y la sonda seguirá viaje hacia un asteroide con cola, como de cometa.", gap=0.35,
             show="Las muestras llegarían a la Tierra en abril de 2027. Y la sonda seguirá viaje hacia un asteroide con cola, como de cometa.")
    tl.marks['next'] = a; S(capsule_hit := thud(), a + 2.4, .4); S(streak(), b - 1.4, .45)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Vos creés que es un pedazo de la Luna? Comentá.", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'space')

if __name__ == "__main__":
    {"1": part1, "2": part2, "3": part3}[sys.argv[1]]()
