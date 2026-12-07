#!/usr/bin/env python3
"""EL MOLINO — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN': ('es-AR-TomasNeural',  '-5%',  '-2Hz',  'inner',  1.0,  'in'),
 'YO':   ('es-AR-TomasNeural',  '+3%',  '+0Hz',  'store',  0.95, 'yo'),
 'CIRM': ('es-UY-MateoNeural',  '-12%', '-9Hz',  'far',    1.1,  'cirm'),
 'CIR':  ('es-UY-MateoNeural',  '-4%',  '-8Hz',  'store',  0.95, 'cir'),
 'CIRD': ('es-UY-MateoNeural',  '-8%',  '-8Hz',  'door',   1.05, 'cird'),
 'CIRC': ('es-UY-MateoNeural',  '-16%', '-10Hz', 'close',  1.1,  'cosa'),
 'FACD': ('es-AR-TomasNeural',  '-6%',  '-3Hz',  'door',   1.05, 'cosa'),
})

def room(x, seed=1001): return reverb(x, 0.5, 0.2, dark=3000, seed=seed)
def mill_creak(d, rate=0.9, seed=1002, g=1.0):
    r = np.random.default_rng(seed); o = np.zeros(int((d + 2) * SR)); t = 0.1
    while t < d:
        n = 0.5 + 0.3 * r.random(); tt = np.arange(int(n * SR)) / SR
        f = 380 + 160 * np.sin(np.pi * tt / n) + 30 * r.standard_normal()
        y = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / n) ** 2 * 0.15
        y = bp(y, 300, 2500) * (0.6 + 0.4 * (np.sin(2 * np.pi * 23 * tt) > 0))
        s = int(t * SR); o[s:s + len(y)] += y; t += rate * (1 + 0.1 * r.standard_normal())
    return reverb(o[:int(d * SR)] * g, 2.5, 0.6, pre=0.05, dark=2200, seed=seed + 1)[:int(d * SR)]
def knock(n=3, g=1.0, gap=0.5): return room(sfx_knock(n, gap, g)[:, 0], 1003)
def bang(): return room(add(sfx_knock(2, 0.25, 1.4)[:, 0], sfx_slam()[:, 0] * 0.6), 1004)
def snore(d, seed=1005):
    t = np.arange(int(d * SR)) / SR; ph = (t % 3.2) / 3.2
    env_ = np.where(ph < 0.45, np.sin(np.pi * ph / 0.45), 0) ** 2
    y = bp(np.random.default_rng(seed).standard_normal(len(t)), 120, 700) * env_ * (0.6 + 0.4 * np.sin(2 * np.pi * 32 * t)) * 0.35
    return room(y, seed + 1)[:len(t)]
def cloth(): return room(bp(noise(0.8), 800, 6000) * np.sin(np.pi * np.arange(int(0.8 * SR)) / (0.8 * SR)) ** 2 * 0.5, 1006)
def bar_lift(): return room(add(tone(180, 0.3, 0.05) * 0.5, nb(0.25, 300, 2500, 0.06, 0.6), tone(90, 0.4, 0.08) * 0.6), 1007)
def nightfield(d, seed=1010): return wind(d, seed, 300) * 0.25 + crickets(d, seed + 1) * 1.3
def birds(d, seed=1012):
    r = np.random.default_rng(seed); o = np.zeros(int((d + 1) * SR)); t = 0.3
    while t < d:
        n = 0.08 + 0.1 * r.random(); tt = np.arange(int(n * SR)) / SR; f0 = r.uniform(2500, 4200)
        y = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.3 * np.sin(2 * np.pi * 14 * tt))) / SR) * np.sin(np.pi * tt / n) * 0.08
        s = int(t * SR); o[s:s + len(y)] += y; t += r.uniform(0.15, 0.9)
    return reverb(o[:int(d * SR)], 1.5, 0.4, seed=seed + 1)[:int(d * SR)]

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    L('h1', 'YOIN', "Primera noche en la estancia. El capataz me dejó una sola regla.", gap=0.9)
    tl.marks['title'] = 4.0
    L('m1', 'CIRM', "Si el molino gira sin viento, no se sale del rancho.", gap=0.5)
    L('h2', 'YOIN', "Me desperté a las tres. El molino estaba girando. Y la vela, en la mesa, ni se movía.", gap=0.8)
    L('h3', 'YOIN', "Cirilo dormía en el otro catre, con el sombrero en la cara.", gap=0.5)
    kn = M('knock', 0.7, adv=True); S(knock(3), kn, 0.9)
    L('d1', 'CIRD', "Facundo, abrime. Me quedé afuera.", gap=1.3)
    L('h4', 'YOIN', "Era la voz de Cirilo. Pero Cirilo estaba ahí, roncando.", gap=0.6)
    bn = M('bang', 0.6, adv=True); S(bang(), bn, 1.0)
    L('d2', 'CIRD', "¡Abrí, muchacho, que hace frío!", gap=0.5)
    sg = M('sting', 0.6, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    nf = nightfield(dur, 1020) * 0.8
    mc = mill_creak(dur, 0.9, 1021) * envelope(dur, [(0, 1.0), (mk['knock'], 0.5), (dur, 0.5)])
    sn = snore(dur) * envelope(dur, [(0, 0), (tl.T('h3')['start'] - 1.5, 0), (tl.T('h3')['start'] - 0.5, 1), (mk['sting'] - 0.3, 1), (mk['sting'], 0), (dur, 0)])
    dr = drone(dur, 32.7, 320, 1022)
    drg = envelope(dur, [(0, 0.6), (mk['knock'], 0.9), (mk['bang'], 1.2), (mk['sting'], 1.4), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 1023)
    sgg = envelope(dur, [(0, 0.2), (mk['knock'], 0.4), (mk['bang'] - 1, 0.9), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, nf, 1.0), (0, mc, 1.0), (0, sn, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['knock'], sfx_heart(dur - mk['knock'], 80, 1.5), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_steps(1.4, 2.6), 0.1, 0.4)
    L('h1', 'YOIN', "Fui hasta el catre y le saqué el poncho de encima.", gap=0.4)
    tl.marks['title'] = 1.2
    pl = M('pull', 0.3, adv=True); S(cloth(), pl, 0.8); S(sfx_sting(0.6), pl + 0.3, 0.6)
    L('h2', 'YOIN', "Abajo no había nadie. Solo el recado y el sombrero.", gap=0.6)
    L('h2b', 'YOIN', "Y el colchón todavía estaba tibio.", gap=0.5)
    kn = M('knock', 0.5, adv=True); S(knock(3, 1.1), kn, 0.9)
    L('d1', 'CIRD', "El que dormía ahí no era yo, Facundo. Abrime.", gap=1.2)
    cn = M('corner', 0.6, adv=True)
    L('c1', 'CIRC', "No le abras.", gap=0.2)
    L('h3', 'YOIN', "La voz salió del rincón oscuro, atrás de la cocina.", gap=0.5)
    L('c2', 'CIRC', "El de afuera no soy yo.", gap=0.6)
    L('h4', 'YOIN', "Dos Cirilos. Uno afuera… y uno adentro, conmigo.", gap=0.6)
    sg = M('sting', 0.5, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    nf = nightfield(dur, 1030) * 0.7
    mc = mill_creak(dur, 0.85, 1031) * 0.6
    dr = drone(dur, 30.9, 320, 1032)
    drg = envelope(dur, [(0, 0.8), (mk['pull'], 1.1), (mk['knock'], 0.8), (mk['corner'], 1.2), (mk['sting'], 1.4), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 1033)
    sgg = envelope(dur, [(0, 0.3), (mk['pull'], 0.9), (mk['knock'], 0.3), (mk['corner'], 1.0), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, nf, 1.0), (0, mc, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 92, 1.2), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(bar_lift(), 0.2, 0.9); S(sfx_creak(1.2), 1.0, 0.7)
    L('h1', 'YOIN', "Levanté la tranca y abrí.", gap=0.5)
    tl.marks['title'] = 1.2
    L('c1', 'CIR', "¡Salí, rápido! ¡No mires para atrás!", gap=0.6)
    rn = M('run', 0.2, adv=True); S(sfx_steps(5.5, 6.0), rn, 0.6)
    L('h2', 'YOIN', "Corrimos hasta el molino. Atrás, la puerta del rancho se cerró sola.", gap=0.5)
    S(sfx_slam(), tl.t - 1.6, 0.5)
    st = M('stop', 0.4, adv=True); S(sfx_clunk(1.0), st, 0.6)
    L('h3', 'YOIN', "El molino se frenó de golpe. Y empezó a aclarar.", gap=0.5)
    L('c2', 'CIR', "Hay algo en este campo que aprende las voces. Cuando el molino gira sin viento, está practicando.", gap=0.7)
    L('y1', 'YO', "¿Y el que estaba adentro conmigo?", gap=0.4)
    L('c3', 'CIR', "No sé, muchacho. Yo pasé la noche en el galpón.", gap=0.5)
    fd = M('fac', 0.7, adv=True)
    L('f1', 'FACD', "Cirilo, abrime. Me quedé afuera.", gap=0.1)
    sg = M('sting', 0.5, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos volverías a dormir en el rancho?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    nf = nightfield(dur, 1040) * envelope(dur, [(0, 0.7), (mk['stop'], 0.7), (mk['stop'] + 3, 0.2), (dur, 0.2)])
    bd = birds(dur) * envelope(dur, [(0, 0), (mk['stop'] + 1, 0), (mk['stop'] + 4, 1), (mk['fac'], 1), (mk['fac'] + 0.3, 0), (dur, 0)])
    mc = mill_creak(dur, 0.6, 1041) * envelope(dur, [(0, 0.8), (mk['stop'], 1.0), (mk['stop'] + 0.1, 0), (dur, 0)])
    dr = drone(dur, 34.6, 320, 1042)
    drg = envelope(dur, [(0, 1.1), (mk['run'], 1.2), (mk['stop'], 0.4), (mk['fac'] - 2, 0.3), (mk['fac'], 1.2), (mk['sting'], 1.4), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 1043)
    sgg = envelope(dur, [(0, 0.7), (mk['run'], 1.0), (mk['stop'], 0.0), (mk['fac'], 0.8), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    warm = strings(dur, (261.6, 329.6, 392.0), 1044) * envelope(dur, [(0, 0), (mk['stop'], 0), (mk['stop'] + 2, 0.5), (mk['fac'] - 1, 0.4), (mk['fac'], 0)])
    beds = [(0, nf, 1.0), (0, bd, 1.0), (0, mc, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, warm, 1.0), (0, sfx_heart(mk['stop'], 110, 1.0), 0.55)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
