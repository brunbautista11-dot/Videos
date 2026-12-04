#!/usr/bin/env python3
"""CANCHA 5 — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN':  ('es-UY-MateoNeural',  '-4%',  '-2Hz',  'inner',   1.0,  'in'),
 'YO':    ('es-UY-MateoNeural',  '+5%',  '+2Hz',  'store',   0.95, 'yo'),
 'BUZO':  ('es-PY-MarioNeural',  '-10%', '-12Hz', 'door',    1.05, 'cosa'),
 'BUZOW': ('es-PY-MarioNeural',  '-14%', '-12Hz', 'close',   1.1,  'cosa'),
 'RUBEN': ('es-AR-TomasNeural',  '+2%',  '-4Hz',  'store',   0.95, 'rub'),
 'RUBENF':('es-AR-TomasNeural',  '+8%',  '+0Hz',  'far',     1.1,  'rub'),
})

def out(x, seed=701, wet=0.3): return reverb(x, 1.6, wet, pre=0.02, dark=3500, seed=seed)
def kick(g=1.0): return out(add(tone(68, 0.35, 0.045) * 1.2, nb(0.07, 300, 3500, 0.01, 0.9), tone(140, 0.15, 0.02) * 0.4) * g, 702, 0.25)
def fence(g=1.0):
    d = 1.6; t = np.arange(int(d * SR)) / SR
    y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate((1730, 2210, 2950, 3410, 4170, 5230))) / 6
    y *= (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 23 * t))) * np.exp(-t / 0.35) * 0.4
    y = add(y, nb(d, 1500, 7000, 0.15, 0.4), tone(90, 0.3, 0.04) * 0.6)
    return out(y * g, 703, 0.35)
def netsw(): return out(bp(noise(0.6), 1200, 6000) * np.sin(np.pi * np.arange(int(0.6 * SR)) / (0.6 * SR)) ** 2 * 0.5, 704)
def lamp_on(g=1.0):
    c = sfx_clunk(1.0)[:, 0]; d = 1.2; t = np.arange(int(d * SR)) / SR
    hm = (np.sin(2 * np.pi * 100 * t) * 0.08 + bp(noise(d), 3000, 8000) * 0.04) * np.minimum(1, t / 0.6) * np.exp(-t / 0.8)
    return out(add(c, hm) * g, 705, 0.45)
def lamp_off(g=1.0):
    d = 1.5; t = np.arange(int(d * SR)) / SR
    zap = signal.sawtooth(2 * np.pi * np.cumsum(120 * (1 - 0.7 * t / d)) / SR) * np.exp(-t / 0.3) * 0.25
    b = add(tone(44, 1.2, 0.25) * 1.3, lp(noise(0.4), 900) * env_exp(int(0.4 * SR), 0.03), zap)
    return out(np.tanh(b * 1.3) * g, 706, 0.5)
def roll(d=2.0, g=1.0):
    t = np.arange(int(d * SR)) / SR
    y = lp(noise(d), 260) * 1.2 * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t)) * np.sin(np.pi * t / d) ** 0.5
    return out(y * g, 707, 0.2)
def catch():
    return out(add(tone(110, 0.3, 0.05) * 1.2, nb(0.1, 200, 2500, 0.02, 1.2), nb(0.05, 2000, 6000, 0.01, 0.4)), 708, 0.3)
def padlock():
    o = np.zeros(int(1.6 * SR))
    for i in range(5):
        k = add(tone(2400 + 300 * (i % 3), 0.25, 0.03) * 0.2, nb(0.04, 2000, 8000, 0.006, 0.6)); s = int(i * 0.17 * SR); o[s:s + len(k)] += k
    return add(o, fence(0.6)[:, 0])
def night(d, seed=710):
    return wind(d, seed, 380) * 0.5 + crickets(d, seed + 1) * 1.4
def dog(g=1.0):
    o = np.zeros(int(2.0 * SR))
    for i, s0 in enumerate((0, 0.45)):
        t = np.arange(int(0.25 * SR)) / SR
        b = signal.sawtooth(2 * np.pi * np.cumsum(520 - 300 * t / 0.25) / SR) * np.sin(np.pi * t / 0.25) * 0.15
        s = int(s0 * SR); o[s:s + len(b)] += bp(b, 300, 2500)
    return reverb(o * g, 2.5, 0.7, dark=2000, seed=711)

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    h = M('hit', 0.15); S(kick(), h, 0.7); S(fence(), h + 0.14, 0.8)
    on = M('on', 0.75); [S(lamp_on(), on + i * 0.18, 0.7) for i in range(4)]
    L('h1', 'YOIN', "Teníamos la cancha reservada a las once. Llegué primero. Y ya había alguien pateando.", gap=0.55)
    tl.marks['title'] = 3.4
    kk = M('kicks', 0.2)
    for i in range(4): S(kick(0.7), kk + i * 2.0, 0.6); S(fence(0.8), kk + i * 2.0 + 0.32, 0.6)
    L('h2', 'YOIN', "Un flaco de buzo negro, con la capucha puesta. Le pegaba al alambrado, siempre en el mismo lugar.", gap=0.6)
    L('b1', 'BUZO', "¿Atajás mientras llegan los tuyos? A tres goles.", gap=0.7)
    L('h3', 'YOIN', "Me paré en el arco.", gap=0.4)
    sh = M('shot', 2.6, adv=True); S(sfx_steps(1.0, 5.0), sh - 1.1, 0.4); S(kick(1.3), sh, 0.9); S(sfx_whoosh(0.4), sh + 0.15, 0.7); S(netsw(), sh + 0.38, 0.8)
    S(lamp_off(), sh + 1.0, 0.9)
    L('h4', 'YOIN', "El primero ni lo vi. Y con el gol, se apagó una torre de luz.", gap=0.5)
    bz = M('buzz', 0.4, adv=True); S(sfx_buzz(1.4), bz, 0.6); S(sfx_ding(1568, 1, g=0.3), bz + 0.1, 0.4)
    L('h5', 'YOIN', "Me vibró el celular. Era el grupo: suspendido, no hay luz en todo el barrio.", gap=0.3)
    L('b2', 'BUZO', "Uno a cero. Faltan dos.", gap=0.7)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    nt = night(dur, 712)
    hm = roomtone(dur, 100, 713) * 0.6 * envelope(dur, [(0, 0), (mk['on'], 0), (mk['on'] + .5, 1), (mk['shot'] + 1, 1), (mk['shot'] + 1.2, .7), (dur, .7)])
    dr = drone(dur, 32.7, 340, 714)
    drg = envelope(dur, [(0, 0.5), (mk['shot'] - 2, 0.8), (mk['shot'] + 1, 1.2), (mk['buzz'], 0.7), (mk['sting'], 1.3), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 715)
    sgg = envelope(dur, [(0, 0), (mk['shot'] - 2.5, 0), (mk['shot'], 0.9), (mk['shot'] + 1.5, 0.3), (mk['sting'] - 2, 0.8), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, nt, 1.0), (0, hm, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['shot'] - 2.5, sfx_heart(dur - mk['shot'] + 2.5, 80, 1.5), 0.55), (6.0, dog(0.6), 1.0)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(padlock(), 0.1, 0.8); S(padlock(), 3.4, 0.7)
    L('h1', 'YOIN', "Agarré la mochila y fui a la puerta del alambrado. Tenía candado. Del lado de afuera.", gap=0.25)
    tl.marks['title'] = 1.0
    rl = M('roll', 0.4, adv=True); S(roll(2.2), rl, 0.8)
    L('b1', 'BUZO', "Si te vas, perdés.", gap=2.0)
    tc = M('torch', 0.6, adv=True); S(sfx_steps(1.8, 2.4), tc - 0.4, 0.5); S(sfx_click(), tc + 0.9, 0.6)
    L('r1', 'RUBEN', "¿Qué hacés adentro, gurí? La cancha cerró a las diez.", gap=1.0)
    L('y1', 'YO', "Hay un flaco que no me deja ir.", gap=0.3)
    L('r2', 'RUBEN', "¿Qué flaco? Estás solo.", gap=0.4)
    sw = M('sweep', 0.1, adv=True)
    L('h2', 'YOIN', "Rubén alumbró toda la cancha. No había nadie.", gap=0.4)
    cr = M('cross', 0.3, adv=True); S(roll(2.6, 1.1), cr, 0.8); S(netsw(), cr + 2.6, 0.9); S(lamp_off(), cr + 3.3, 0.9)
    L('h3', 'YOIN', "Pero la pelota cruzó sola y se metió en mi arco.", gap=0.1)
    tl.t = max(tl.t, cr + 3.9)
    L('b2', 'BUZOW', "Dos a cero.", gap=0.3)
    sg = M('sting', 0.5, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    nt = night(dur, 720)
    hm = roomtone(dur, 100, 721) * 0.5 * envelope(dur, [(0, 1), (mk['cross'] + 3.3, 1), (mk['cross'] + 3.5, .6), (dur, .6)])
    dr = drone(dur, 30.9, 320, 722)
    drg = envelope(dur, [(0, 0.8), (mk['torch'], 0.4), (mk['sweep'], 0.8), (mk['cross'], 1.1), (mk['sting'], 1.3), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 723)
    sgg = envelope(dur, [(0, 0.3), (mk['torch'], 0.0), (mk['sweep'], 0.5), (mk['cross'] + 2, 1.0), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, nt, 1.0), (0, hm, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 88, 1.5), 0.5), (mk['torch'] - 3, dog(0.5), 1.0)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    tl.marks['title'] = 1.3
    S(sfx_flicker(0.6), 0.1, 0.5); S(lamp_off(), 0.6, 0.9)
    L('h1', 'YOIN', "Volví al arco. Si me hacía el tercero, se apagaba todo. Y no quería saber qué pasaba a oscuras.", gap=0.9)
    ru = M('runup', 0.4, adv=True); S(sfx_steps(1.6, 4.5), ru + 0.4, 0.45)
    L('r1', 'RUBENF', "¡Atajala, gurí!", gap=0.2)
    kk = M('kick', 0.5, adv=True); S(kick(1.4), kk, 0.9); S(sfx_riser(1.6), kk - 1.0, 0.35)
    L('h2a', 'YOIN', "Me tiré a la derecha.", gap=0.25)
    ca = M('catch', 0.35, adv=True); S(catch(), ca, 1.0); S(sfx_steps(0.3, 3), ca + 0.25, 0.5)
    L('h2b', 'YOIN', "Y la sentí en las manos. Helada.", gap=0.4)
    L('b1', 'BUZO', "Buena. La revancha, el jueves.", gap=0.8)
    lo = M('lightson', 0.8, adv=True); [S(lamp_on(), lo + i * 0.22, 0.7) for i in range(4)]
    S(padlock(), lo + 1.3, 0.6); S(sfx_creak(1.0), lo + 2.2, 0.4)
    L('r2', 'RUBEN', "¿Con quién hablabas, gurí?", gap=2.4)
    bd = M('board', 0.5, adv=True); S(sfx_steps(1.4, 3.0), bd, 0.4)
    L('h3', 'YOIN', "En el pizarrón de reservas, con tiza, alguien había escrito: jueves, once de la noche. Revancha.", gap=1.2)
    L('c1', 'BUZOW', "No faltes.", gap=0.6)
    sg = M('sting', 0.35, adv=True); S(sfx_sting(), sg, 0.95); S(lamp_off(1.0), sg, 0.6)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos irías a la revancha?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    nt = night(dur, 730)
    hm = roomtone(dur, 100, 731) * 0.5 * envelope(dur, [(0, .6), (mk['lightson'], .6), (mk['lightson'] + .5, 1), (mk['sting'], 1), (mk['sting'] + .1, 0), (dur, 0)])
    dr = drone(dur, 34.6, 340, 732)
    drg = envelope(dur, [(0, 0.9), (mk['kick'], 1.2), (mk['catch'] + 1, 0.5), (mk['lightson'], 0.2), (mk['board'], 0.6), (mk['sting'], 1.3), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 733)
    sgg = envelope(dur, [(0, 0.4), (mk['kick'] - 1, 0.9), (mk['catch'], 1.2), (mk['catch'] + .3, 0.2), (mk['lightson'], 0), (mk['board'] + 2, 0.5), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    warm = strings(dur, (261.6, 329.6, 392.0), 734) * envelope(dur, [(0, 0), (mk['lightson'], 0), (mk['lightson'] + 1, 0.5), (mk['board'], 0)])
    beds = [(0, nt, 1.0), (0, hm, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, warm, 1.0), (0, sfx_heart(mk['catch'], 96, 2.0), 0.55)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
