#!/usr/bin/env python3
"""Virales 10/12/2026 — 3 shorts. p1: ve los ojos de su gata en las caras (Cortex)  p2: el Sol tiene 55 % más plata (A&A, Uppsala)  p3: vuelve el wētāpunga, el insecto gigante (NZ J. Zoology)"""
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

def water_drop(): return reverb(add(tone(1500, .12, .03) * .5, tone(2400, .08, .02) * .2), 1.2, .4, seed=121)
def dry_crack(): return reverb(add(nb(.3, 2500, 9000, .04, .6), nb(.2, 600, 2500, .05, .4)), .6, .25, seed=122)
def pop_on(): return reverb(add(tone(660, .15, .04) * .5, tone(990, .2, .06) * .4), .8, .3, seed=123)
def heartbeat(d, bpm=70): return st(sfx_heart(d, bpm)) * .8

def lab_music(dur, seed=7, bpm=92, prog=None, bright=1.0):
    """Música original: pad suave + arpegio de campanitas + bajo y percusión liviana."""
    n = int(dur * SR); o = np.zeros((n, 2)); beat = 60 / bpm; bar = 4 * beat
    prog = prog or [(110.0, (440.0, 523.3, 659.3)), (87.3, (349.2, 440.0, 523.3)), (130.8, (523.3, 659.3, 784.0)), (98.0, (392.0, 493.9, 587.3))]
    r = np.random.default_rng(seed); t0 = 0.0; i = 0
    while t0 < dur:
        root, ch = prog[i % 4]
        pad = sum(sine_pad(f / 2, bar + .5) for f in ch) / 3; L_ = len(pad)
        env = np.minimum(1, np.arange(L_) / (.4 * SR)) * np.minimum(1, (L_ - np.arange(L_)) / (.5 * SR)); place(o, lp(pad, 1400) * env, t0, .22)
        for b8 in range(8):
            f = ch[(b8 * 2 + i) % 3] * (2 if b8 % 4 == 3 else 1)
            place(o, tone(f, .45, .14, ((2.0, .25), (3.0, .1))) * .3 * bright, t0 + b8 * beat / 2, .4)
            if b8 % 2 == 0: place(o, lp(saw(root / 2, beat * .45), 480) * env_exp(int(beat * .45 * SR), .14), t0 + b8 * beat / 2, .3)
        t0 += bar; i += 1
    b = 0
    while b * beat < dur:
        tt = b * beat
        if b % 2 == 0: place(o, add(tone(56, .4, .11) * 1.2, nb(.04, 200, 1500, .01, .3)), tt, .45)
        else: place(o, add(nb(.16, 1200, 7000, .05, .55), tone(220, .1, .03) * .3), tt, .28)
        place(o, nb(.05, 6000, 13000, .015, .3), tt + beat / 2, .3)
        b += 1
    return reverb(o, 1.5, .25, dark=5000, seed=12)

def meow(f0=620):
    t = np.arange(int(.55 * SR)) / SR; f = f0 + 260 * np.sin(np.pi * t / .55) - 120 * t
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + .45 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * np.minimum(1, t / .05) * np.minimum(1, (.55 - t) / .12)
    return reverb(bp(y * .3, 300, 4000), .9, .3, seed=61)
def purr(d):
    t = np.arange(int(d * SR)) / SR
    return lp(np.random.default_rng(3).standard_normal(len(t)), 300) * (.5 + .5 * np.sin(2 * np.pi * 24 * t)) * .5
def shimmer():
    o = np.zeros(int(1.4 * SR))
    for i, f in enumerate((2093, 2637, 3136, 4186)):
        x = tone(f, .9, .3) * .25; s = int(i * .08 * SR); o[s:s + len(x)] += x[:len(o) - s]
    return reverb(o, 2.0, .5, seed=62)
def chirp_bug():
    t = np.arange(int(.25 * SR)) / SR
    return reverb(np.sin(2 * np.pi * 3600 * t) * (np.sin(2 * np.pi * 40 * t) > 0) * np.exp(-t / .1) * .2, .6, .3, seed=63)

# ================================================================ P1 — VE LOS OJOS DE SU GATA EN LAS CARAS
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(meow(), 0.0, .55); S(sfx_sting(.6), .9, .35)
    L('h1', 'N', "Después de una operación en el cerebro, este hombre empezó a ver los ojos de su gata... en las caras de la gente.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .7); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('e1', 'N', "Es un caso real, publicado en la revista Cortex por investigadores de Dartmouth, en Estados Unidos.", gap=0.1,
             show="Es un caso real, publicado en la revista «Cortex» por investigadores de Dartmouth, en Estados Unidos.")
    tl.marks['who'] = a; S(chime(), a + .4, .35); S(stamp(), b - .5, .45)
    a, b = L('e2', 'N', "Tiene veintiocho años. Le sacaron parte del lóbulo temporal derecho por una malformación de vasos sanguíneos.", gap=0.35,
             show="Tiene 28 años. Le sacaron parte del lóbulo temporal derecho por una malformación de vasos sanguíneos.")
    tl.marks['surg'] = a; S(scan_hum(2.4), a + 1.4, .4)
    a, b = L('e3', 'N', "Desde entonces, algunos días ve en las caras rasgos de su gata Luna: ojos almendrados, pupilas enormes... y hasta rayas.", gap=0.35)
    tl.marks['sees'] = a; [S(pop_on(), b - 3.0 + i * .9, .45) for i in range(3)]; S(purr(2.0), a + .5, .25)
    a, b = L('e4', 'N', "Y al revés: si a la mañana ve primero una cara humana, esos ojos pueden pasar a otras caras... y a la gata.", gap=0.35)
    tl.marks['rev'] = a; S(sfx_whoosh(), a + .3, .4); S(meow(760), b - .8, .4)
    a, b = L('e5', 'N', "¿Por qué? Los investigadores creen que el cerebro saca rasgos guardados en la memoria y los mezcla con lo que ve.", gap=0.35)
    tl.marks['why'] = a; S(riser(1.6), a + 1.6, .35); S(spark(), b - 1.0, .4)
    a, b = L('e6', 'N', "Y no es el único: a ese laboratorio ya le escribieron más de doscientas cincuenta personas que ven caras deformadas.", gap=0.35,
             show="Y no es el único: a ese laboratorio ya le escribieron más de 250 personas que ven caras deformadas.")
    tl.marks['many'] = a; S(ticks(1.8, 14), a + .8, .3); S(stamp(), b - .4, .45)
    a, b = L('e7', 'N', "En mil novecientos ochenta y seis ya se describió a una mujer que, tras un ACV, veía cara de caniche en todos los pasajeros de un ómnibus.", gap=0.35,
             show="En 1986 ya se describió a una mujer que, tras un ACV, veía cara de caniche en todos los pasajeros de un ómnibus.")
    tl.marks['old'] = a; S(bark(), b - 1.2, .35)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Vos sos más de gatos o de perros? Comentá.", gap=0.15)
    W(1.3); dur = tl.t
    bed(tl, dur, 'ocean')

# ================================================================ P2 — EL SOL TIENE 55 % MÁS PLATA
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(shimmer(), 0.0, .5); S(clink(), .4, .4)
    L('h1', 'N', "El Sol tiene cincuenta y cinco por ciento más plata de lo que se creía.", gap=0.2,
      show="El Sol tiene 55 % más plata de lo que se creía.")
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('e1', 'N', "Lo calculó un equipo de la Universidad de Uppsala, en Suecia, y salió en la revista Astronomy and Astrophysics.", gap=0.1,
             show="Lo calculó un equipo de la Universidad de Uppsala, en Suecia, y salió en la revista «Astronomy & Astrophysics».")
    tl.marks['who'] = a; S(chime(), a + .4, .35); S(stamp(), b - .5, .45)
    a, b = L('e2', 'N', "¿Cómo se mide la plata de una estrella? Con su luz: cada elemento deja unas líneas oscuras, como una huella digital.", gap=0.35)
    tl.marks['how'] = a; S(scan_hum(2.6), a + 2.2, .4)
    a, b = L('e3', 'N', "El misterio: el Sol y los meteoritos más primitivos nacieron de la misma nube de gas y polvo, hace unos cuatro mil seiscientos millones de años.", gap=0.35,
             show="El misterio: el Sol y los meteoritos más primitivos nacieron de la misma nube de gas y polvo, hace unos 4.600 millones de años.")
    tl.marks['myst'] = a; S(streak(), a + 1.0, .4)
    a, b = L('e4', 'N', "Entonces deberían tener una proporción de plata parecida... pero en el Sol siempre aparecía menos.", gap=0.35)
    tl.marks['should'] = a; S(sfx_sting(.6), b - .6, .4)
    a, b = L('e5', 'N', "¿El problema? Los modelos viejos no tenían en cuenta que la radiación intensa del Sol altera a los átomos de plata.", gap=0.35)
    tl.marks['fix'] = a; S(zap(), a + 2.4, .4); S(zap(), a + 3.0, .35)
    a, b = L('e6', 'N', "Con un modelo nuevo, en una supercomputadora, la plata del Sol subió un cincuenta y cinco por ciento... y ahora se acerca mucho a la de los meteoritos.", gap=0.35,
             show="Con un modelo nuevo, en una supercomputadora, la plata del Sol subió un 55 %... y ahora se acerca mucho a la de los meteoritos.")
    tl.marks['result'] = a; S(ticks(2.0, 14), a + 2.2, .3); S(stamp(), b - .5, .5)
    a, b = L('e7', 'N', "Ahora quieren usar el método en otras estrellas, para saber dónde se fabrica la plata del universo.", gap=0.35)
    tl.marks['next'] = a; S(shimmer(), b - 1.2, .4)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Vos sabías que el Sol tiene plata? Comentá.", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'space')

# ================================================================ P3 — VUELVE EL WĒTĀPUNGA
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(chirp_bug(), 0.0, .5); S(chirp_bug(), .35, .4)
    L('h1', 'N', "Este insecto pesa más que un ratón... y casi desaparece del planeta.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .7); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('e1', 'N', "Es el uetapunga, un insecto gigante de Nueva Zelanda: el más pesado del grupo de los grillos y saltamontes.", gap=0.1,
             show="Es el wētāpunga, un insecto gigante de Nueva Zelanda: el más pesado del grupo de los grillos y saltamontes.")
    tl.marks['who'] = a; S(chime(), a + .4, .35); S(stamp(), b - .5, .45)
    a, b = L('e2', 'N', "Una hembra adulta puede pesar hasta treinta y cinco gramos: más que un gorrión. Y come hojas, de noche.", gap=0.35,
             show="Una hembra adulta puede pesar hasta 35 gramos: más que un gorrión. Y come hojas, de noche.")
    tl.marks['size'] = a; S(ticks(1.6, 14), a + .6, .3); S(thud(), a + 2.6, .5)
    a, b = L('e3', 'N', "Pero la tala de bosques y las ratas y armiños que llegaron de afuera lo dejaron en una sola isla: Hauturu.", gap=0.35,
             show="Pero la tala de bosques y las ratas y armiños que llegaron de afuera lo dejaron en una sola isla: Hauturu-o-Toi.")
    tl.marks['fall'] = a; S(squeak(), a + 2.4, .4); S(sfx_sting(.6), b - .6, .4)
    a, b = L('e4', 'N', "Quedaban tan pocos que empezaron a criarlo: primero el parque Butterfly Creek y después el zoológico de Auckland.", gap=0.35)
    tl.marks['breed'] = a; [S(pop_on(), a + 2.0 + i * .4, .4) for i in range(4)]
    a, b = L('e5', 'N', "En quince años soltaron más de once mil en ocho islas sin predadores y dos santuarios con cerco.", gap=0.35,
             show="En 15 años soltaron más de 11.000 en ocho islas sin predadores y dos santuarios con cerco.")
    tl.marks['free'] = a; S(ticks(2.2, 14), a + .6, .3); S(stamp(), b - .4, .45)
    a, b = L('e6', 'N', "Y funcionó: en dos islas ya nacieron al menos cuatro generaciones en libertad. Pasó de especie en peligro... a especie en aumento.", gap=0.35)
    tl.marks['works'] = a; S(riser(1.6), b - 2.4, .35); S(chime(), b - .6, .4)
    a, b = L('e7', 'N', "El plan se publicó en una revista de zoología, como receta para salvar a otros insectos en peligro.", gap=0.35)
    tl.marks['paper'] = a; S(stamp(), b - .5, .4)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Te animarías a tenerlo en la mano? Comentá.", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'desert', extra=[(0, st(cricket(dur, 7)) * .5, 1.0)])

if __name__ == "__main__":
    {"1": part1, "2": part2, "3": part3}[sys.argv[1]]()
