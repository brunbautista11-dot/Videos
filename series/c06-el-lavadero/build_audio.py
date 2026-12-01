#!/usr/bin/env python3
"""EL LAVADERO — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN':  ('es-AR-TomasNeural',  '-4%',  '-2Hz', 'inner',   1.0,  'in'),
 'YO':    ('es-AR-TomasNeural',  '+4%',  '+0Hz', 'room',    0.9,  'yo'),
 'PILW':  ('es-PY-TaniaNeural',  '-14%', '-6Hz', 'whisper', 1.1,  'cosa'),
 'PILC':  ('es-PY-TaniaNeural',  '-16%', '-8Hz', 'close',   1.1,  'cosa'),
 'MARTAT':('es-AR-ElenaNeural',  '-2%',  '-2Hz', 'radio',   0.95, 'tel'),
 'MARTA': ('es-AR-ElenaNeural',  '-4%',  '-3Hz', 'room',    0.95, 'marta'),
})

def room(x, seed=601): return reverb(x, 0.9, 0.25, pre=0.01, dark=3500, seed=seed)
def washer(d, seed=602, spin=1.0):
    """drum turning: motor hum + rhythmic slosh"""
    r = np.random.default_rng(seed); t = np.arange(int(d * SR)) / SR
    hum = (np.sin(2 * np.pi * 50 * t) * 0.3 + signal.sawtooth(2 * np.pi * 100 * t) * 0.06)
    sl = lp(r.standard_normal(len(t)), 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * spin * t)) ** 3 * 0.8
    thump = np.sin(2 * np.pi * 45 * t) * (np.sin(2 * np.pi * 0.9 * spin * t) > 0.95) * 0.5
    return room(lp(hum + sl + thump, 2500), seed)[:len(t)]
def bell():
    o = np.zeros(int(1.6 * SR))
    for i, f in enumerate((2093, 2637, 2349)):
        k = tone(f, 1.2, 0.25, h=((2.7, .3),)) * 0.18; s = int(i * 0.07 * SR); o[s:s + len(k)] += k
    return room(o, 603)
def unlatch(): return room(add(sfx_click()[:, 0], tone(160, 0.3, 0.05) * 0.6), 604)
def rain(d, seed=605, g=1.0):
    r = np.random.default_rng(seed); y = bp(r.standard_normal((int(d * SR), 2)), 900, 7000) * 0.25
    return (y + lp(r.standard_normal((int(d * SR), 2)), 300) * 0.35) * g
def hum(d, seed=606):
    t = np.arange(int(d * SR)) / SR
    return st(signal.sawtooth(2 * np.pi * 100 * t) * 0.03 + bp(np.random.default_rng(seed).standard_normal(len(t)), 3000, 8000) * 0.02)
def squeak(d=0.6):
    t = np.arange(int(d * SR)) / SR
    return room(np.sin(2 * np.pi * np.cumsum(1400 + 600 * t / d) / SR) * 0.12 * np.sin(np.pi * t / d), 607)
def ringf(d=1.8):
    t = np.arange(int(d * SR)) / SR
    return st(lp(np.sin(2 * np.pi * 425 * t) * 0.16 * ((t % 1.2) < 0.6), 3000))
def zipper(d=0.9):
    t = np.arange(int(d * SR)) / SR
    return room(bp(noise(d), 2000, 7000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * t))) * 0.3 * np.sin(np.pi * t / d), 608)

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    st6 = M('start6', 0.2, adv=True); S(sfx_clunk(0.7), st6, 0.5); S(sfx_beep(880), st6 + 0.05, 0.5)
    L('h1', 'YOIN', "Eran las dos de la mañana en el lavadero de veinticuatro horas. Yo era el único cliente. Y el lavarropas seis arrancó solo.", gap=0.3)
    tl.marks['title'] = 3.6
    W(1.0)
    L('h2', 'YOIN', "Vengo de noche porque no hay nadie. Pongo mi ropa en el dos, me siento y miro el celular.", gap=0.3)
    ap = M('approach', 0.3, adv=True); S(sfx_steps(1.6, 2.6), ap, 0.5)
    L('h3', 'YOIN', "El seis no era el mío. Adentro giraba un piloto amarillo.", gap=0.6)
    wr = M('write', 0.4, adv=True); S(squeak(0.5), wr + 0.1, 0.5); S(squeak(0.6), wr + 0.9, 0.5)
    L('h4', 'YOIN', "Y en el vidrio empañado, alguien escribió algo. Desde adentro.", gap=0.3)
    L('h5', 'YOIN', "Decía: sacame.", gap=0.5)
    stp = M('stop', 0.5, adv=True); S(sfx_motor_die(1.4, 50.0), stp, 0.5); S(unlatch(), stp + 1.3, 0.9)
    bl = M('bell', 1.9, adv=True); S(bell(), bl, 0.9)
    L('c1', 'PILW', "Es mío... ¿me lo alcanzás?", gap=0.9)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    w6 = washer(dur, 610) * envelope(dur, [(0, 0), (mk['start6'], 0), (mk['start6'] + 0.6, 1), (mk['stop'], 1), (mk['stop'] + 1.2, 0), (dur, 0)])
    w2 = washer(dur, 611, 0.7) * 0.4
    rn = rain(dur, 612, 0.45)
    dr = drone(dur, 34.6, 360, 613)
    drg = envelope(dur, [(0, 0.6), (mk['approach'], 0.8), (mk['write'], 1.1), (mk['sting'], 1.3), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 614)
    sgg = envelope(dur, [(0, 0), (mk['approach'], 0), (mk['write'], 0.8), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, w6, 1.0), (0, w2, 1.0), (0, rn, 1.0), (0, hum(dur), 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['write'], sfx_heart(dur - mk['write'], 76, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_steps(2.2, 3.0), 0.3, 0.5); S(zipper(), 0.2, 0.5)
    L('h1', 'YOIN', "Agarré la mochila y fui a la puerta. Sin mi ropa.", gap=0.3)
    tl.marks['title'] = 0.9
    dr_ = M('door', 0.3, adv=True); S(sfx_knock(2, 0.35, 0.6), dr_, 0.6); S(sfx_click(), dr_ + 0.9, 0.6)
    L('h2', 'YOIN', "Estaba trabada. Desde afuera.", gap=0.6)
    al = M('all', 0.5, adv=True); S(sfx_flicker(1.4), al - 0.3, 0.4)
    for i in range(7): S(sfx_clunk(0.6), al + 0.5 + i * 0.45, 0.35)
    L('h3', 'YOIN', "Entonces arrancaron todos los lavarropas. Uno por uno. Y en cada uno giraba el mismo piloto amarillo.", gap=0.6)
    cl_ = M('call', 0.4, adv=True)
    L('h4', 'YOIN', "Llamé al número del cartel. Marta, la encargada.", gap=0.1); S(ringf(1.8), tl.t + 0.1, 0.5); W(1.7)
    L('m1', 'MARTAT', "¿Estás adentro? ¿Quién te abrió? El lavadero cierra a las diez.", gap=0.2)
    L('y1', 'YO', "Pero el cartel dice veinticuatro horas.", gap=0.3)
    L('m2', 'MARTAT', "Ese cartel lo saqué hace años. Desde lo de la señora del piloto.", gap=0.3)
    S(static(0.4), tl.t + 0.05, 0.4)
    rf = M('refl', 0.6, adv=True); S(sfx_riser(2.0), rf - 1.2, 0.4)
    L('h5', 'YOIN', "En el reflejo del vidrio la vi. Sentada en el banco. Donde yo estaba.", gap=0.3)
    L('c1', 'PILC', "Te sentaste arriba de mi ropa.", gap=0.7)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    ws = sum(washer(dur, 620 + i, 0.8 + 0.07 * i) * envelope(dur, [(0, 0), (mk['all'] + 0.5 + i * 0.45, 0), (mk['all'] + 1.0 + i * 0.45, 1), (dur, 1)]) for i in range(7)) * 0.35
    rn = rain(dur, 630, 0.6)
    dr = drone(dur, 32.7, 340, 631)
    drg = envelope(dur, [(0, 0.8), (mk['call'], 0.4), (mk['refl'], 1.0), (mk['sting'], 1.2), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 632)
    sgg = envelope(dur, [(0, 0.3), (mk['call'], 0.0), (mk['refl'], 0.8), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, ws, 1.0), (0, rn, 1.0), (0, hum(dur), 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 84, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    tl.marks['title'] = 1.2
    S(sfx_whoosh(0.6), 0.2, 0.5)
    L('h1', 'YOIN', "Me di vuelta. En el banco no había nadie. Solo el piloto amarillo, doblado. Mojado.", gap=0.3)
    sp = M('stopall', 0.5, adv=True); S(sfx_motor_die(1.6, 50.0), sp, 0.6)
    for i in range(8): S(unlatch(), sp + 1.4 + i * 0.32, 0.6)
    L('h2', 'YOIN', "Todos los lavarropas pararon juntos. Y las puertitas se abrieron. Una por una.", gap=0.6)
    L('c1', 'PILC', "Probátelo. Es de tu talle.", gap=0.5)
    pt = M('putin', 0.6, adv=True); S(sfx_slam(), pt + 2.6, 0.35); S(sfx_beep(880), pt + 3.4, 0.5)
    L('h3', 'YOIN', "No me lo puse. Lo metí en el seis, cerré la puerta y apreté lavar.", gap=0.0)
    ul = M('unlock', 0.4, adv=True); S(unlatch(), ul, 1.0); S(bell(), ul + 0.8, 0.7)
    L('h4', 'YOIN', "La puerta de la calle hizo clic. Y salí corriendo bajo la lluvia.", gap=0.3)
    out = M('out', 0.1, adv=True); S(sfx_steps(2.0, 4.2), out, 0.6)
    W(0.5)
    dy = M('day', 0.4, adv=True); S(sfx_whoosh(0.8), dy - 0.2, 0.5)
    L('m1', 'MARTA', "¿El seis? El seis no anda desde hace años, querido. No tiene ni motor.", gap=0.5)
    nt = M('night', 0.5, adv=True); S(sfx_whoosh(0.8), nt - 0.2, 0.5); S(zipper(), nt + 0.6, 0.6)
    L('h5', 'YOIN', "Esa noche abrí la mochila. Mi ropa estaba limpia. Y doblado arriba de todo...", gap=0.5)
    rv = M('reveal', 0.3, adv=True)
    L('h6', 'YOIN', "el piloto amarillo.", gap=0.0)
    L('c2', 'PILW', "Ahora es tuyo.", gap=0.6)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(0.9), sg, 0.9)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos hubieras vuelto por tu ropa?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    ws = sum(washer(dur, 640 + i, 0.8 + 0.07 * i) for i in range(4)) * 0.3 * envelope(dur, [(0, 1), (mk['stopall'], 1), (mk['stopall'] + 1.2, 0), (dur, 0)])
    w6 = washer(dur, 648) * envelope(dur, [(0, 0), (mk['putin'] + 3.4, 0), (mk['putin'] + 3.8, 0.8), (mk['out'], 0.8), (mk['out'] + 0.2, 0), (dur, 0)])
    rn = rain(dur, 650) * envelope(dur, [(0, 0.5), (mk['out'] - 0.2, 0.5), (mk['out'], 1.3), (mk['day'] - 0.3, 1.3), (mk['day'], 0), (mk['night'], 0), (mk['night'] + .3, 0.3), (dur, 0.3)])
    rt = roomtone(dur, 50, 651) * envelope(dur, [(0, 0), (mk['day'], 0), (mk['day'] + .1, 1), (mk['night'], 1), (mk['night'] + .1, 0), (dur, 0)])
    dr = drone(dur, 36.7, 340, 652)
    drg = envelope(dur, [(0, 0.9), (mk['out'], 0.5), (mk['day'], 0.2), (mk['night'], 0.6), (mk['sting'], 1.1), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 653)
    sgg = envelope(dur, [(0, 0.5), (mk['stopall'] + 2, 0.9), (mk['out'], 0.0), (mk['reveal'], 0.4), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    warm = strings(dur, (261.6, 329.6, 392.0), 654) * envelope(dur, [(0, 0), (mk['day'], 0), (mk['day'] + 1, 0.4), (mk['night'], 0)])
    beds = [(0, ws, 1.0), (0, w6, 1.0), (0, rn, 1.0), (0, rt, 0.8), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, warm, 1.0), (0, sfx_heart(mk['out'], 100, 1.0), 0.5)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
