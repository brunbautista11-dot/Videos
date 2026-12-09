#!/usr/bin/env python3
"""Virales 09/12/2026 — 3 shorts. p1: tardígrados que se secan y reviven (Nature)  p2: fosfoésteres en Bennu (Nature)  p3: el ejercicio entrena el nervio vago (Circulation Research)"""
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

# ================================================================ P1 — TARDÍGRADOS: SE SECAN Y REVIVEN
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(water_drop(), 0.0, .6); S(dry_crack(), .5, .4)
    L('h1', 'N', "Este bichito se seca por completo... y cuando le das agua, revive.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .7); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('e1', 'N', "Es un tardígrado, el famoso osito de agua: suele medir menos de un milímetro y vive en el musgo.", gap=0.1,
             show="Es un tardígrado, el famoso «osito de agua»: suele medir menos de un milímetro y vive en el musgo.")
    tl.marks['who'] = a; S(bubbles2(2.4), a + .3, .35); S(stamp(), b - .5, .4)
    a, b = L('e2', 'N', "Así, seco, aguanta frío y calor extremos, mucha radiación... y hasta el vacío del espacio.", gap=0.35)
    tl.marks['powers'] = a; [S(sfx_ding(1100 + i * 220, 1, g=.3), a + 1.6 + i * .8, .55) for i in range(4)]
    a, b = L('e3', 'N', "Ahora, un estudio publicado en la revista Nature, del instituto Max Perutz Labs de Viena, miró adentro de sus células.", gap=0.35)
    tl.marks['study'] = a; S(chime(), a + .4, .35); S(scan_hum(2.6), b - 2.6, .4)
    a, b = L('e4', 'N', "Y descubrió que ya vienen preparadas: tienen casi tres veces más materia seca que una célula humana.", gap=0.35)
    tl.marks['dense'] = a; S(ticks(1.6, 14), b - 2.2, .3); S(stamp(), b - .4, .45)
    a, b = L('e5', 'N', "Además, el ochenta y tres por ciento de sus ribosomas, las fábricas de proteínas, están apagados... incluso con agua y comida.", gap=0.35,
             show="Además, el 83 % de sus ribosomas, las fábricas de proteínas, están apagados... incluso con agua y comida.")
    tl.marks['ribo'] = a; S(ticks(1.4, 14), a + .8, .3); S(hum_off(), b - 1.6, .45)
    a, b = L('e6', 'N', "En la prueba de secar y volver a mojar, sobrevivió cerca de la mitad de sus células... y ninguna de las humanas.", gap=0.35)
    tl.marks['test'] = a; S(dry_crack(), a + 1.4, .4); S(water_drop(), a + 2.4, .5); S(sfx_sting(.6), b - .6, .35)
    a, b = L('e7', 'N', "Así, cuando vuelve el agua, las fábricas ya están listas para arrancar. Ojo: es ciencia básica, todavía no sirve para conservar órganos.", gap=0.35)
    tl.marks['care'] = a; [S(pop_on(), a + 1.6 + i * .3, .45) for i in range(4)]
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Qué superpoder animal te gustaría tener? Comentá.", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'ocean', extra=[(0, st(bubbles2(dur, 9)) * .25, 1.0)])

# ================================================================ P2 — BENNU: LA PIEZA DE LA VIDA
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sonar(), 0.0, .45); S(streak(), .3, .45)
    L('h1', 'N', "En una piedra del espacio encontraron una pieza clave de la química de la vida.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('e1', 'N', "Viene del asteroide Bennu. La sonda OSIRIS-REx, de la NASA, le sacó un puñado de polvo y piedritas.", gap=0.1,
             show="Viene del asteroide Bennu. La sonda «OSIRIS-REx», de la NASA, le sacó un puñado de polvo y piedritas.")
    tl.marks['who'] = a; S(rocket(2.0), a + .4, .35); S(spark(), b - 1.2, .45)
    a, b = L('e2', 'N', "La cápsula aterrizó en Utah, en septiembre de dos mil veintitrés, con ciento veintiún gramos y medio de muestra.", gap=0.35,
             show="La cápsula aterrizó en Utah, en septiembre de 2023, con 121,6 gramos de muestra.")
    tl.marks['back'] = a; S(streak(), a + .3, .45); S(thud(), a + 2.2, .5); S(ticks(1.6, 14), b - 2.0, .3)
    a, b = L('e3', 'N', "Ahora, un estudio en la revista Nature encontró ahí fosfoésteres de metilo y de etilo.", gap=0.35)
    tl.marks['found'] = a; S(chime(), a + .4, .35); S(stamp(), b - .4, .45)
    a, b = L('e4', 'N', "¿Y eso qué es? Un enlace que une fósforo, oxígeno y carbono... el mismo tipo de unión que arma la columna del ADN y del ARN.", gap=0.35)
    tl.marks['what'] = a; S(scan_hum(3.0), a + 1.2, .4); S(chime(), b - .8, .35)
    a, b = L('e5', 'N', "Es la primera vez que se hallan fosfoésteres formados sin vida en material traído del espacio.", gap=0.35)
    tl.marks['first'] = a; S(sfx_sting(.7), b - .8, .4)
    a, b = L('e6', 'N', "¿Cómo se formaron? Experimentos sugieren que fue al evaporarse agua con fosfato y compuestos orgánicos en la roca madre de Bennu.", gap=0.35)
    tl.marks['how'] = a; S(sfx_hiss(1.4), a + 2.0, .35); S(bubbles2(2.0, 5), a + 3.4, .3)
    a, b = L('e7', 'N', "Ojo: no es vida extraterrestre, y son cantidades diminutas. Pero muestra que esas piezas se pueden armar solas en el espacio.", gap=0.35)
    tl.marks['care'] = a; S(clink(), b - 1.6, .4); S(clink(), b - 1.2, .35)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Vos creés que la vida empezó en el espacio? Comentá.", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'space')

# ================================================================ P3 — EL EJERCICIO ENTRENA EL NERVIO VAGO
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(heartbeat(1.8, 120), 0.0, .7)
    L('h1', 'N', "Hacer ejercicio entrena un nervio que le dice a tu corazón: calmate.", gap=0.2,
      show="Hacer ejercicio entrena un nervio que le dice a tu corazón: «calmate».")
    t = M('title', 0.05); S(boom(), t, .7); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('e1', 'N', "Es el nervio vago: la gran autopista que conecta el cerebro con el corazón, los pulmones y la panza.", gap=0.1)
    tl.marks['who'] = a; S(riser(1.4), a + 1.4, .35); S(stamp(), b - .5, .4)
    a, b = L('e2', 'N', "Maneja el modo descanso. Más actividad del vago se asocia a un corazón más lento en reposo y a menos inflamación.", gap=0.35)
    tl.marks['role'] = a; S(heartbeat(3.0, 60), a + 2.0, .5)
    a, b = L('e3', 'N', "Un equipo de dos universidades de Londres lo estudió en ratones. Salió en la revista Circulation Research.", gap=0.35,
             show="Un equipo de dos universidades de Londres lo estudió en ratones. Salió en la revista «Circulation Research».")
    tl.marks['study'] = a; S(squeak2(), a + 2.6, .5); S(squeak2(), a + 2.9, .4); S(chime(), b - .5, .35)
    a, b = L('e4', 'N', "Después de seis semanas de entrenamiento, sus neuronas del vago, en reposo, eran el doble de activas.", gap=0.35)
    tl.marks['train'] = a; S(ticks(1.8, 12), a + .6, .3); S(stamp(), b - .5, .5)
    a, b = L('e5', 'N', "¿La clave? El lactato: una sustancia que sube en la sangre cuando el ejercicio es moderado o intenso.", gap=0.35)
    tl.marks['lact'] = a; S(riser(1.6), a + 2.0, .35); S(spark(), b - .8, .4)
    a, b = L('e6', 'N', "Por eso los autores dicen que la mejor forma de estimular el nervio vago... es moverse.", gap=0.35)
    tl.marks['quote'] = a; S(sfx_sting(.6), b - .6, .4)
    a, b = L('e7', 'N', "Ojo: es un estudio en ratones y falta confirmarlo en personas. Pero es una razón más para salir a moverte.", gap=0.35)
    tl.marks['care'] = a; S(chime(), b - .6, .35)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Qué ejercicio hacés vos? Comentá.", gap=0.15)
    W(1.6); dur = tl.t
    bed2(tl, dur, lab_music(dur + 1, bpm=104, prog=[(130.8, (523.3, 659.3, 784.0)), (98.0, (392.0, 493.9, 587.3)), (110.0, (440.0, 523.3, 659.3)), (87.3, (349.2, 440.0, 523.3))]) * .9)

if __name__ == "__main__":
    {"1": part1, "2": part2, "3": part3}[sys.argv[1]]()
