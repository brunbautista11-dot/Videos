#!/usr/bin/env python3
"""Virales 30/11/2026 — 3 shorts. p1: los mirlos que no tocan la cascabel  p2: el hielo del polo norte de Marte es más limpio  p3: souvenirs de piedra de hace 500.000 años"""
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

# ================================================================ P1 — los mirlos y la cascabel
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(birdcall(), 0.05, .6)
    L('h1', 'N', "Este pájaro le pegó más de ochenta veces a una serpiente... pero a la cascabel, la tocó una sola vez.", gap=0.2,
      show="Este pájaro le pegó más de 80 veces a una serpiente... pero a la cascabel, la tocó una sola vez.")
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('b1', 'N', "Es el mirlo de alas rojas, famoso por defender su nido a los picotazos.", gap=0.1)
    tl.marks['who'] = a; S(birdcall(), a + 1.0, .4); S(peck(), b - .9, .5); S(peck(), b - .7, .5)
    a, b = L('b2', 'N', "Científicos de la Universidad Estatal de Oregón pusieron modelos realistas de depredadores a pocos metros de decenas de nidos.", gap=0.35)
    tl.marks['models'] = a; S(chime(), b - 1.2, .35)
    a, b = L('b3', 'N', "Arrendajos, ardillas de tierra, serpientes inofensivas... y serpientes de cascabel.", gap=0.35)
    tl.marks['preds'] = a; S(rattle(1.4), b - 1.4, .55)
    a, b = L('b4', 'N', "A la serpiente inofensiva le dieron más de ochenta golpes. A la cascabel... uno solo. Y solo atacaban cuando ya había pichones.", gap=0.35,
             show="A la serpiente inofensiva le dieron más de 80 golpes. A la cascabel... uno solo. Y solo atacaban cuando ya había pichones.")
    tl.marks['hits'] = a; S(ticks(1.6, 14), a + 1.6, .3); S(stamp(), a + 5.0, .5)
    a, b = L('b5', 'N', "Lo raro: en el oeste de Oregón, las cascabeles casi desaparecieron en el siglo diecinueve. Estos pájaros, probablemente, nunca vieron una.", gap=0.35,
             show="Lo raro: en el oeste de Oregón, las cascabeles casi desaparecieron en el siglo XIX. Estos pájaros, probablemente, nunca vieron una.")
    tl.marks['never'] = a; S(whoosh_low(), a + .4, .4); S(stamp(), b - .5, .45)
    a, b = L('b6', 'N', "Y no la ignoraron: le pasaban volando en picada, bien cerca... pero sin tocarla.", gap=0.35)
    tl.marks['swoop'] = a; S(streak(), a + 1.4, .45); S(streak(), a + 2.6, .4)
    a, b = L('b7', 'N', "¿Reconocieron el peligro, o algo de la víbora los hizo dudar? Nadie lo sabe todavía. Salió en Behavioral Ecology.", gap=0.4)
    tl.marks['pub'] = a; S(rattle(.9), a + 2.0, .35); S(chime(), b - 1.2, .4)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Vos te animarías a tocar una víbora?", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'desert', extra=[(0, st(cricket(dur)) * .6, 1.0)])

# ================================================================ P2 — el hielo limpio del polo norte de Marte
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(wind_s(2.0), 0.0, .5)
    L('h1', 'N', "El hielo del polo norte de Marte... es mucho más limpio de lo que creíamos.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('g1', 'N', "Hasta ahora se calculaba que su capa de arriba podía tener hasta un veinticinco por ciento de polvo.", gap=0.1,
             show="Hasta ahora se calculaba que su capa de arriba podía tener hasta un 25% de polvo.")
    tl.marks['who'] = a; S(ticks(1.6, 14), b - 2.2, .3)
    a, b = L('g2', 'N', "Un nuevo estudio dice que es más cerca de un tres por ciento.", gap=0.35,
             show="Un nuevo estudio dice que es más cerca de un 3%.")
    tl.marks['now'] = a; S(stamp(), b - .4, .5)
    a, b = L('g3', 'N', "Lo hicieron científicos de la Universidad de Washington, en Estados Unidos, con datos del módulo Phoenix y de naves que orbitan Marte.", gap=0.35)
    tl.marks['team'] = a; S(beep_tx(), b - 1.2, .35)
    a, b = L('g4', 'N', "El truco: usaron un modelo hecho para la nieve y el hielo de la Tierra, en vez de uno pensado para el suelo de la Luna.", gap=0.35)
    tl.marks['trick'] = a; S(chime(), a + 3.0, .35); S(zap(), b - 1.0, .35)
    a, b = L('g5', 'N', "En el cráter Korolev, antes se calculaba entre quince y veintidós por ciento de polvo. Ahora: menos de medio por ciento.", gap=0.35,
             show="En el cráter Korolev, antes se calculaba entre 15 y 22% de polvo. Ahora: menos de medio por ciento.")
    tl.marks['korolev'] = a; S(ticks(1.4, 12), a + 2.4, .3); S(stamp(), b - .5, .5)
    a, b = L('g6', 'N', "El polo es como un sándwich helado: capas de hielo limpio separadas por capas más sucias. Y el hielo con polvo absorbe más calor... y se evapora más rápido.", gap=0.35)
    tl.marks['sandwich'] = a; S(whoosh_low(), b - 1.6, .4)
    a, b = L('g7', 'N', "Esas capas guardan la historia del clima de Marte. El estudio salió en la revista npj Space Exploration.", gap=0.4)
    tl.marks['pub'] = a; S(chime(), b - 1.2, .4)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Te irías a vivir al polo de Marte?", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'space', extra=[(0, st(wind(dur, seed=77, f=500)) * .35, 1.0)])

# ================================================================ P3 — souvenirs de piedra de hace 500.000 años
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(clink(), 0.05, .6)
    L('h1', 'N', "Hace medio millón de años... los humanos ya guardaban recuerdos de viaje.", gap=0.2)
    t = M('title', 0.05); S(boom(), t, .8); S(sfx_whoosh(), t - .25, .6); W(1.0)
    a, b = L('k1', 'N', "En la cueva de Qesem, en Israel, aparecieron piedritas de colores traídas de distintos lugares. Sin ningún uso práctico.", gap=0.1,
             show="En la cueva de Qesem, en Israel, aparecieron piedritas de colores traídas de distintos lugares. Sin ningún uso práctico.")
    tl.marks['who'] = a; S(clink(), a + 3.2, .4); S(clink(), a + 3.8, .35); S(stamp(), b - .5, .45)
    a, b = L('k2', 'N', "Se fueron juntando durante unos doscientos mil años, desde hace unos cuatrocientos mil.", gap=0.35,
             show="Se fueron juntando durante unos 200.000 años, desde hace unos 400.000.")
    tl.marks['time'] = a; S(ticks(1.8, 14), a + .6, .3)
    a, b = L('k3', 'N', "En el valle de Sakhnin, también en Israel, hay hachas de piedra talladas alrededor de fósiles. Unas diez, entre más de doscientas.", gap=0.35,
             show="En el valle de Sakhnin, también en Israel, hay hachas de piedra talladas alrededor de fósiles. Unas 10, entre más de 200.")
    tl.marks['axes'] = a; S(clank(), a + 2.6, .35); S(ticks(1.2, 12), b - 1.6, .3)
    a, b = L('k4', 'N', "Y herramientas viejísimas, ya gastadas, que alguien volvió a afilar... pero dejando casi intacta la superficie original.", gap=0.35)
    tl.marks['old'] = a; S(zap(), b - 1.6, .35)
    a, b = L('k5', 'N', "Investigadores de la Universidad de Tel Aviv proponen una idea: eran souvenirs. Objetos para acordarse.", gap=0.35)
    tl.marks['idea'] = a; S(stamp(), b - 1.6, .5)
    a, b = L('k6', 'N', "Una memoria externa: ayudaban a separar lo que de verdad pasó... de lo imaginado. Y quizás ayudaron a formar nuestra memoria.", gap=0.35)
    tl.marks['mem'] = a; S(chime(), b - 1.4, .4)
    a, b = L('k7', 'N', "Ojo: es una hipótesis y todavía hay que probarla. Salió en la revista Evolutionary Anthropology.", gap=0.4)
    tl.marks['pub'] = a; S(stamp(), a + 1.6, .45)
    ec_ = M('endcard', 0.5, adv=True); S(sfx_whoosh(), ec_ - .2, .6)
    L('q', 'NQ', "¿Vos guardás piedritas de tus viajes?", gap=0.15)
    W(1.6); dur = tl.t
    bed(tl, dur, 'ocean', extra=[(0, st(crackle(dur)) * .5, 1.0)])

if __name__ == "__main__":
    {"1": part1, "2": part2, "3": part3}[sys.argv[1]]()
