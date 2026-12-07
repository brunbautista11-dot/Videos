#!/usr/bin/env python3
"""NIVEL -3 — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN': ('es-UY-ValentinaNeural', '-4%',  '-1Hz', 'inner',   1.0,  'in'),
 'YO':   ('es-UY-ValentinaNeural', '+4%',  '+1Hz', 'store',   0.9,  'yo'),
 'HECR': ('es-AR-TomasNeural',     '-2%',  '-3Hz', 'radio',   1.0,  'hec'),
 'HEC':  ('es-AR-TomasNeural',     '+2%',  '-3Hz', 'store',   0.95, 'hec'),
 'DOBW': ('es-UY-ValentinaNeural', '-12%', '-4Hz', 'whisper', 1.1,  'dob'),
 'DOBC': ('es-UY-ValentinaNeural', '-10%', '-3Hz', 'car',     1.0,  'dob'),
})

def gar(x, seed=901, wet=0.4): return reverb(x, 2.2, wet, pre=0.03, dark=3000, seed=seed)
def tube_off(g=1.0):
    c = sfx_clunk(1.0)[:, 0]; d = 0.5; t = np.arange(int(d * SR)) / SR
    z = np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.08) * 0.2 + bp(noise(d), 2000, 6000) * np.exp(-t / 0.05) * 0.2
    return gar(add(c * 0.8, z) * g, 902)
def tube_on(g=1.0):
    o = np.zeros(int(1.0 * SR))
    for s0 in (0, 0.12, 0.31):
        k = add(tone(120, 0.08, 0.02) * 0.3, nb(0.04, 2000, 7000, 0.01, 0.4)); s = int(s0 * SR); o[s:s + len(k)] += k
    return gar(o * g, 903)
def buzzhum(d, seed=904):
    t = np.arange(int(d * SR)) / SR
    y = (np.sin(2 * np.pi * 120 * t) * 0.04 + np.sin(2 * np.pi * 240 * t) * 0.02 + bp(np.random.default_rng(seed).standard_normal(len(t)), 3000, 8000) * 0.01)
    return st(y)
def intercom(): return add(sfx_buzz(1.2)[:, 0] * 0.9, sfx_beep(880, 0.15, 0.3)[:, 0])
def door_bang(): return gar(sfx_slam()[:, 0], 905, 0.5)
def echo_steps(d, rate=3.0, g=1.0): return reverb(lp(sfx_steps(d, rate)[:, 0], 1500) * g, 3.0, 0.7, pre=0.08, dark=1500, seed=906)
def idle(d, g=1.0): return engine(d, 31.0, 907, 0.6) * g
def street(d, seed=908): return wind(d, seed, 600) * 0.4 + crowd(d, seed + 1) * 0.15

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    for i in range(3): S(tube_off(), 0.15 + i * 0.45, 0.75)
    L('h1', 'YOIN', "Cerré el local a las doce. Bajé al menos tres a buscar el auto.", gap=1.3)
    tl.marks['title'] = 3.8
    L('h2', 'YOIN', "Estaba vacío. Bueno, casi. Al lado del mío había un auto gris, viejo… con el motor en marcha y las luces prendidas.", gap=0.5)
    M('peek', 0.4, adv=True); S(sfx_steps(1.4, 3.0), tl.t - 1.2, 0.4)
    L('h3', 'YOIN', "Me asomé. No había nadie adentro.", gap=0.3)
    bz = M('buzz', 0.5, adv=True); S(intercom(), bz, 0.75)
    L('r1', 'HECR', "Señorita, ¿qué hace en el menos tres? Ese piso está cerrado desde las diez.", gap=0.9)
    L('y1', 'YO', "Vine a buscar mi auto. ¿Me levanta la barrera?", gap=0.4)
    L('r2', 'HECR', "Señorita… en la cámara no veo ningún auto. La veo a usted sola. Y a alguien parado atrás suyo.", gap=0.6)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    hm = buzzhum(dur) * 0.8
    rt = roomtone(dur, 60, 910) * 0.5
    en = idle(dur, 1.0) * envelope(dur, [(0, 0.15), (mk['peek'], 0.6), (mk['buzz'], 0.35), (dur, 0.35)])
    dr = drone(dur, 32.7, 330, 911)
    drg = envelope(dur, [(0, 0.6), (mk['peek'], 0.9), (mk['buzz'], 0.7), (mk['sting'] - 2, 1.1), (mk['sting'], 1.4), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 912)
    sgg = envelope(dur, [(0, 0), (mk['peek'], 0.4), (mk['buzz'], 0.2), (mk['sting'] - 3, 0.9), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, hm, 1.0), (0, rt, 1.0), (0, en, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['buzz'], sfx_heart(dur - mk['buzz'], 82, 1.5), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(door_bang(), 0.1, 0.9); S(sfx_steps(4.5, 5.5), 0.3, 0.55)
    L('h1', 'YOIN', "Corrí a la escalera. Subí un piso entero sin respirar.", gap=0.5)
    tl.marks['title'] = 1.1
    M('sign1', 0.4, adv=True)
    L('h2', 'YOIN', "Pero el cartel decía menos tres. Subí otro piso. Menos tres.", gap=0.2)
    S(sfx_steps(2.6, 5.0), tl.t - 2.2, 0.5)
    sp = M('stop', 0.4, adv=True); S(echo_steps(2.0, 3.0), sp, 0.7)
    L('h3', 'YOIN', "Abajo, alguien subía. Y cuando yo me paraba… se paraba también.", gap=0.8)
    M('look', 0.3, adv=True)
    ic = M('ic', 1.2, adv=True); S(intercom(), ic, 0.7)
    L('r1', 'HECR', "No mire para abajo. Lo que la sigue quiere que se dé vuelta. Suba con los ojos cerrados.", gap=0.7)
    dk = M('dark', 0.4, adv=True); S(tube_off(1.2), dk, 0.9)
    hd = M('hand', 1.1, adv=True)
    L('w1', 'DOBW', "Sofía… soy yo. Mirame.", gap=0.2)
    L('h4', 'YOIN', "Era mi voz.", gap=0.4)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    hm = buzzhum(dur, 920) * 0.6 * envelope(dur, [(0, 1), (mk['dark'], 1), (mk['dark'] + .05, 0), (dur, 0)])
    rt = roomtone(dur, 60, 921) * 0.4
    dr = drone(dur, 30.9, 320, 922)
    drg = envelope(dur, [(0, 0.9), (mk['stop'], 1.0), (mk['ic'], 0.7), (mk['dark'], 1.2), (mk['sting'], 1.4), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 923)
    sgg = envelope(dur, [(0, 0.5), (mk['stop'], 0.9), (mk['ic'], 0.3), (mk['hand'], 1.1), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, hm, 1.0), (0, rt, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 100, 1.0), 0.55)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_steps(9.0, 2.6), 0.4, 0.45)
    L('h1', 'YOIN', "Cerré los ojos y subí. Contando los escalones.", gap=0.6)
    tl.marks['title'] = 1.0
    L('w1', 'DOBW', "Sofía, pará. Me dejaste sola abajo.", gap=0.6)
    L('h2', 'YOIN', "Cuarenta escalones. Cincuenta. Hasta que empujé una puerta… y sentí el aire de la calle.", gap=0.5)
    op = M('open', 0.3, adv=True); S(door_bang(), op - 0.1, 0.6)
    L('r1', 'HEC', "¡Señorita! ¿De dónde salió? Hace diez minutos que la veo en la cámara del menos tres.", gap=0.9)
    M('mon', 0.3, adv=True)
    L('h3', 'YOIN', "En el monitor estaba el auto gris. Y en el asiento del acompañante… estaba yo.", gap=0.6)
    cr = M('car', 0.6, adv=True); S(sfx_riser(2.0), cr - 0.5, 0.3)
    L('h4', 'YOIN', "El auto gris subió la rampa. Y frenó al lado mío.", gap=0.4)
    wn = M('win', 1.0, adv=True); S(sfx_brake(1.2), wn - 1.0, 0.4); S(sfx_motor_die(0.3), wn + 0.2, 0.0)
    L('d1', 'DOBC', "Subí. Te llevo a casa.", gap=0.6)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos te subirías al auto gris?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    stg = street(dur) * envelope(dur, [(0, 0), (mk['open'], 0), (mk['open'] + 0.3, 1), (dur, 1)])
    en = idle(dur, 1.0) * envelope(dur, [(0, 0), (mk['car'] - 0.5, 0), (mk['car'] + 1.5, 1.2), (mk['win'], 0.7), (dur, 0.7)])
    dr = drone(dur, 34.6, 330, 932)
    drg = envelope(dur, [(0, 1.2), (mk['open'], 0.4), (mk['mon'], 0.9), (mk['car'], 1.1), (mk['sting'], 1.4), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 933)
    sgg = envelope(dur, [(0, 0.8), (mk['open'], 0.0), (mk['mon'], 0.6), (mk['car'], 0.9), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    beds = [(0, stg, 1.0), (0, en, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(mk['open'], 104, 1.0), 0.6), (mk['mon'], sfx_heart(dur - mk['mon'], 86, 1.5), 0.45)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
