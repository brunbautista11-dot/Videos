#!/usr/bin/env python3
"""EL SERENO — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN': ('es-UY-MateoNeural',  '-4%',  '-3Hz',  'inner',  1.0,  'in'),
 'YO':   ('es-UY-MateoNeural',  '+4%',  '+0Hz',  'room',   0.95, 'yo'),
 'RUB':  ('es-PY-MarioNeural',  '-4%',  '-6Hz',  'radio',  1.05, 'rub'),
 'RUBD': ('es-PY-MarioNeural',  '-16%', '-14Hz', 'radio',  1.1,  'cosa'),
 'CEN':  ('es-UY-ValentinaNeural', '+2%', '+0Hz', 'radio', 1.0,  'cen'),
})

def chk(snd, seed=2001): return reverb(snd, 2.6, 0.5, pre=0.06, dark=2600, seed=seed)
def lamp_off(seed=2002): return chk(add(sfx_clunk(0.9)[:, 0], nb(0.12, 2000, 7000, 0.02, 0.4)), seed)
def squelch(): return st(add(nb(0.18, 900, 5000, 0.05, 0.9), tone(1400, 0.05, 0.02) * 0.3))
def hoist(d, seed=2003):
    t = np.arange(int(d * SR)) / SR
    y = engine(d, 55.0, seed, 0.6)[:, 0] * 0.9 + np.sin(2 * np.pi * np.cumsum(np.full(len(t), 260.0)) / SR) * 0.05
    rat = bp(np.random.default_rng(seed).standard_normal(len(t)), 1500, 5000) * (np.sin(2 * np.pi * 9 * t) > 0.6) * 0.12
    return chk((y + rat) * np.minimum(1, t / 0.3), seed + 1)[:len(t)]
def cage_bang(): return chk(add(sfx_slam()[:, 0] * 1.2, sfx_knock(1, 0.2, 1.4)[:, 0], tone(95, 1.4, 0.4, h=((2.3, .4), (3.9, .2))) * 0.8), 2005)
def gate(): return chk(add(sfx_shutter(1.1)[:, 0] * 0.8, nb(1.0, 1200, 6000, 0.4, 0.25)), 2006)
def hum(d): t = np.arange(int(d * SR)) / SR; return st(lp(np.sin(2 * np.pi * 100 * t) + 0.4 * np.sin(2 * np.pi * 200 * t), 400) * 0.08)
def citynight(d, seed=2010):
    traffic = lp(np.random.default_rng(seed).standard_normal((int(d * SR), 2)), 220, 2) * 0.9
    return wind(d, seed + 1, 420) * 0.35 + traffic * 0.6 + crickets(d, seed + 2) * 0.35
def dog(seed=2012):
    o = np.zeros(int(1.6 * SR))
    for i, s in enumerate((0, 0.35)):
        tt = np.arange(int(0.18 * SR)) / SR; f = 520 - 300 * tt / 0.18
        y = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.18) * 0.2
        k = int(s * SR); o[k:k + len(y)] += bp(y, 300, 2500)
    return reverb(o, 3.0, 0.7, pre=0.12, dark=1800, seed=seed)
def bone_turn():
    r = np.random.default_rng(2013); o = np.zeros(int(1.5 * SR))
    for i in range(14):
        k = nb(0.05, 400, 3000, 0.01, 0.6 * r.uniform(.5, 1)); s = int(r.uniform(0, 1.2) * SR); o[s:s + len(k)] += k
    return chk(o + bp(noise(1.5), 200, 900) * np.sin(np.pi * np.arange(len(o)) / len(o)) * 0.2, 2014)

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(static(1.0), 0.0, 0.5)
    L('r1', 'RUB', "Sereno, ¿me copiás? ¿Por qué apagaste las luces del piso seis?", gap=0.35)
    S(squelch(), tl.t + 0.05, 0.6)
    tl.marks['title'] = round(tl.t + 0.3, 3)
    L('h1', 'YOIN', "Primera noche de sereno. Siete pisos de hormigón, y yo solo en la garita.", gap=1.0)
    L('h2', 'YOIN', "Miré para arriba. El seis estaba a oscuras.", gap=0.45)
    o5 = M('off5', 0.55, adv=True); S(lamp_off(), o5, 0.9)
    L('h3', 'YOIN', "Y en ese momento, se apagó el cinco.", gap=0.25)
    L('y1', 'YO', "Ruben, yo no toqué nada.", gap=0.55); S(squelch(), tl.t + 0.05, 0.5)
    L('r2', 'RUB', "Se están apagando para abajo, botija. Como si alguien viniera bajando.", gap=0.45)
    o4 = M('off4', 0.45, adv=True); S(lamp_off(2021), o4, 0.9)
    o3 = M('off3', 0.85, adv=True); S(lamp_off(2022), o3, 0.95)
    lf = M('lift', 0.4)
    L('h4', 'YOIN', "Y el montacargas, que estaba arriba de todo, empezó a bajar solo.", gap=0.4)
    o2 = M('off2', 0.35, adv=True); S(lamp_off(2023), o2, 1.0)
    o1 = M('off1', 0.7, adv=True); S(lamp_off(2024), o1, 1.0)
    o0 = M('off0', 0.7, adv=True); S(lamp_off(2025), o0, 1.05)
    L('h5', 'YOIN', "Ya no quedaba ninguna luz entre él y yo.", gap=0.3)
    sg = M('sting', 0.5, adv=True); S(cage_bang(), sg, 1.0); S(sfx_sting(), sg, 0.9); S(sfx_flicker(1.2), sg + 0.1, 0.5)
    S(hoist(sg - lf, 2026), lf, 0.9)
    ec = M('endcard', 1.4, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    cn = citynight(dur) * 0.9
    dr = drone(dur, 32.7, 320, 2030)
    drg = envelope(dur, [(0, 0.6), (mk['off5'], 0.9), (mk['lift'], 1.2), (mk['sting'], 1.5), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 2031)
    sgg = envelope(dur, [(0, 0.15), (mk['off5'], 0.4), (mk['off2'], 0.9), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, cn, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, hum(dur) * envelope(dur, [(0, 1), (mk['sting'], 1), (mk['sting'] + .1, 0), (dur, 0)]), 1.0),
            (mk['off4'], sfx_heart(dur - mk['off4'], 84, 1.4), 0.5), (6.0, dog(), 0.25)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    on = M('on', 0.5, adv=True); S(sfx_click(), on - 0.15, 0.6); S(chk(add(sfx_clunk(1.2)[:, 0], nb(0.4, 80, 400, 0.2, 0.8)), 2040), on, 1.0)
    L('h1', 'YOIN', "Prendí el reflector.", gap=0.2)
    tl.marks['title'] = round(tl.t + 0.2, 3)
    L('h2', 'YOIN', "En cada piso había alguien. Parado en el borde, de espaldas. Con casco.", gap=1.4)
    L('h2b', 'YOIN', "Conté siete. Uno por piso. Todos mirando para adentro.", gap=0.5)
    L('y1', 'YO', "Ruben… ¿vos estás viendo esto?", gap=0.6); S(squelch(), tl.t + 0.05, 0.5)
    L('r1', 'RUB', "Esa obra estuvo parada veinte años, botija. Dicen que la cuadrilla nunca terminó el turno.", gap=0.45)
    L('y2', 'YO', "¿Qué turno?", gap=0.5); S(squelch(), tl.t + 0.05, 0.5)
    L('r2', 'RUB', "El de la noche. El último.", gap=0.4)
    L('h3', 'YOIN', "No se movían. Ni la ropa, con el viento.", gap=0.55)
    s0, e0 = L('h4', 'YOIN', "Y todos, al mismo tiempo, giraron la cabeza.", gap=0.5)
    tn = M('turn', 0.0); tl.marks['turn'] = round(s0 + 1.3, 3); S(bone_turn(), tl.marks['turn'], 0.9)
    sg = M('sting', 0.35, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.4, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    cn = citynight(dur, 2050) * 0.8
    dr = drone(dur, 30.9, 320, 2051)
    drg = envelope(dur, [(0, 0.8), (mk['on'], 1.1), (mk['turn'], 1.3), (mk['sting'], 1.5), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 2052)
    sgg = envelope(dur, [(0, 0.3), (mk['on'] + 1, 0.8), (mk['turn'] - 3, 0.5), (mk['turn'], 1.2), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    rh = hum(dur) * 1.6 * envelope(dur, [(0, 0), (mk['on'], 0), (mk['on'] + .05, 1), (dur, 1)])
    beds = [(0, cn, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, rh, 1.0), (0, sfx_heart(dur, 90, 1.3), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    L('h1', 'YOIN', "Apagué el reflector.", gap=0.3)
    of = M('off', 0.2, adv=True); S(sfx_click(), of - 0.1, 0.6); S(chk(sfx_clunk(1.1), 2060), of, 1.0)
    tl.marks['title'] = round(tl.t + 0.5, 3)
    L('h2', 'YOIN', "Cuando se me acostumbraron los ojos, no había nadie. Ni uno.", gap=1.6)
    bg_ = M('bang', 0.6, adv=True); S(cage_bang(), bg_, 1.0); S(sfx_sting(0.6), bg_, 0.6)
    L('h3', 'YOIN', "El montacargas llegó abajo. Y la reja se abrió sola.", gap=0.5)
    S(gate(), tl.t - 1.2, 0.8)
    wk = M('walk', 0.3, adv=True); S(sfx_steps(3.0, 3.0), wk, 0.6)
    L('h4', 'YOIN', "Adentro había un casco viejo. Y el libro de guardia, abierto en una hoja nueva.", gap=0.5)
    L('h5', 'YOIN', "Turno noche. Falta uno.", gap=0.5)
    L('y1', 'YO', "Ruben, ¿me escuchás? ¡Ruben!", gap=0.7); S(squelch(), tl.t + 0.05, 0.5); S(static(1.2, 2061), tl.t + 0.15, 0.4)
    L('c1', 'CEN', "Central a sereno. ¿Con quién hablás? Al lado de la obra hay un baldío.", gap=0.5)
    up = M('up', 0.7, adv=True)
    for i in range(7): S(lamp_off(2070 + i), up + 0.32 * i, 0.7)
    L('r3', 'RUBD', "Subí, Diego. Faltás vos.", gap=0.6)
    sg = M('sting', 0.35, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.4, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos te quedarías a terminar el turno?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    cn = citynight(dur, 2080) * 0.8
    dr = drone(dur, 34.6, 320, 2081)
    drg = envelope(dur, [(0, 1.0), (mk['bang'], 1.3), (mk['walk'], 1.0), (mk['up'], 1.3), (mk['sting'], 1.5), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 2082)
    sgg = envelope(dur, [(0, 0.5), (mk['bang'], 0.9), (mk['walk'], 0.4), (mk['up'] - 3, 0.3), (mk['up'], 1.2), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    beds = [(0, cn, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 96, 1.2), 0.5)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
