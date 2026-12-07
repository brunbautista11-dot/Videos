#!/usr/bin/env python3
"""ANDÉN 2 — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN': ('es-UY-MateoNeural', '-4%',  '-2Hz', 'inner',   1.0,  'in'),
 'YO':   ('es-UY-MateoNeural', '+3%',  '+1Hz', 'store',   0.95, 'yo'),
 'SRA':  ('es-AR-ElenaNeural', '-12%', '-6Hz', 'room',    0.95, 'sra'),
 'SRAW': ('es-AR-ElenaNeural', '-14%', '-7Hz', 'whisper', 1.1,  'sra'),
 'GUA':  ('es-PY-MarioNeural', '-14%', '-10Hz', 'door',   1.05, 'gua'),
 'JEFE': ('es-AR-TomasNeural', '-6%',  '-6Hz', 'store',   0.95, 'jefe'),
})

def horn(d=2.4, g=1.0, far=True):
    t = np.arange(int(d * SR)) / SR
    y = sum(signal.sawtooth(2 * np.pi * f * t * (1 + 0.002 * np.sin(2 * np.pi * 5 * t))) for f in (277.2, 349.2, 415.3)) / 3
    y = lp(y, 1800, 2) * np.minimum(1, t / 0.12) * np.minimum(1, (d - t) / 0.4) * 0.5
    return reverb(lp(y, 1100) * 0.7 if far else y, 3.2 if far else 1.2, 0.75 if far else 0.3, pre=0.06, dark=1600, seed=801) * g
def clacks(d, rate=1.1, seed=802, g=1.0):
    r = np.random.default_rng(seed); o = np.zeros(int((d + 1) * SR)); t = 0.2
    while t < d:
        for off in (0, 0.14):
            k = add(tone(95, 0.15, 0.03) * 0.8, nb(0.05, 400, 2500, 0.01, 0.5)); s = int((t + off) * SR); o[s:s + len(k)] += k
        t += rate * (1 + 0.05 * r.standard_normal())
    rum = lp(np.random.default_rng(seed + 1).standard_normal(len(o)), 120, 3) * 1.2
    return reverb((o + rum)[:int(d * SR)] * g, 0.6, 0.2, seed=seed + 2)[:int(d * SR)]
def screech(d=2.6, g=1.0):
    t = np.arange(int(d * SR)) / SR
    y = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.03 * np.sin(2 * np.pi * 7 * t))) / SR + i) for i, f in enumerate((2650, 3320, 4010))) / 3
    y = y * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.5) * 0.3 + bp(noise(d), 300, 3000) * 0.25 * np.minimum(1, (d - t) / 0.5)
    return reverb(np.tanh(y * 1.5) * g, 1.2, 0.35, seed=803)
def doors(g=1.0): return add(sfx_hiss(1.0)[:, 0], nb(0.6, 200, 1500, 0.2, 0.4)) * g
def slam(): return sfx_slam()
def night(d, seed=810): return wind(d, seed, 420) * 0.55 + crickets(d, seed + 1) * 1.1
def clockclunk(): return reverb(add(tone(1200, 0.4, 0.06) * 0.3, tone(600, 0.6, 0.12) * 0.3, nb(0.04, 1000, 6000, 0.008, 0.6)), 1.4, 0.4, seed=811)

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(horn(), 0.0, 0.7)
    L('h1', 'YOIN', "El último tren salía a las once y cuarenta. Y yo era el único en la estación.", gap=0.7)
    tl.marks['title'] = 3.6
    M('clock', 0.3, adv=True)
    L('h2', 'YOIN', "El reloj de la estación estaba parado. Justo en las once y cuarenta.", gap=0.2)
    sr_ = M('sra', 0.6, adv=True); S(sfx_creak(0.8), sr_ - 0.1, 0.4); S(sfx_sting(0.5), sr_, 0.5)
    L('s1', 'SRA', "¿Va a tomar el de las once y cuarenta?", gap=0.15)
    L('h3', 'YOIN', "No la había escuchado llegar.", gap=0.4)
    L('s2', 'SRA', "Yo lo espero todas las noches. Nunca me deja subir.", gap=0.4)
    lg = M('light', 0.6, adv=True)
    L('h4', 'YOIN', "A lo lejos se prendió una luz. Pero no se escuchaba nada. Ni el motor, ni las vías.", gap=0.3)
    stp = M('stop', 1.4, adv=True); S(sfx_whoosh(1.4), stp - 1.3, 0.5)
    L('h5', 'YOIN', "Los pasajeros iban sentados. Quietos. Mirando al frente.", gap=0.3)
    dr_ = M('door', 0.5, adv=True); S(doors(), dr_, 0.8)
    L('s3', 'SRA', "Suba usted. A mí no me abre.", gap=1.0)
    sg = M('sting', 0.5, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    nt = night(dur, 812)
    dr = drone(dur, 32.7, 330, 813)
    drg = envelope(dur, [(0, 0.6), (mk['sra'], 1.0), (mk['light'], 0.8), (mk['stop'], 1.2), (mk['sting'], 1.4), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 814)
    sgg = envelope(dur, [(0, 0), (mk['sra'] - 0.2, 0), (mk['sra'] + 0.2, 0.7), (mk['light'], 0.3), (mk['stop'], 0.9), (mk['sting'] - 1, 1.0), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, nt, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['light'], sfx_heart(dur - mk['light'], 78, 1.2), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(slam(), 0.15, 0.9)
    L('h1', 'YOIN', "Subí. Y la puerta se cerró sola atrás mío.", gap=0.6)
    tl.marks['title'] = 1.2
    M('sit', 0.3, adv=True); S(sfx_steps(1.0, 3.0), tl.t - 0.2, 0.4)
    L('h2', 'YOIN', "Me senté al lado de la ventana. Nadie se movió.", gap=0.4)
    gd = M('guard', 0.5, adv=True); S(sfx_steps(2.6, 2.2), gd - 1.8, 0.45)
    L('g1', 'GUA', "Boleto.", gap=0.6)
    L('y1', 'YO', "No tengo. Se lo pago acá.", gap=0.5)
    L('g2', 'GUA', "Acá no se paga. Se cambia.", gap=0.5)
    M('win', 0.7, adv=True)
    L('h3', 'YOIN', "En el vidrio se reflejaba el vagón. Y en el reflejo… todos me estaban mirando.", gap=0.3)
    bk = M('brake', 0.7, adv=True); S(screech(2.2, 0.6), bk, 0.6)
    L('h4', 'YOIN', "El tren frenó en una estación. Era la mía. Y en el banco, esperando el tren… estaba yo.", gap=0.9)
    M('turn', 0.6, adv=True)
    L('s1', 'SRA', "Gracias por cambiarme el lugar.", gap=0.7)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    cg = envelope(dur, [(0, 0.3), (mk['sit'], 1.0), (mk['brake'], 1.0), (mk['brake'] + 2.4, 0.0), (dur, 0.0)])
    ck = clacks(dur, 1.05, 820) * cg
    rt = roomtone(dur, 60, 821) * 0.5
    dr = drone(dur, 30.9, 320, 822)
    drg = envelope(dur, [(0, 0.7), (mk['guard'], 1.0), (mk['win'], 1.2), (mk['brake'], 0.8), (mk['turn'], 1.2), (mk['sting'], 1.4), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 823)
    sgg = envelope(dur, [(0, 0.2), (mk['guard'], 0.4), (mk['win'], 1.0), (mk['win'] + 4, 0.4), (mk['turn'], 1.0), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, ck, 1.0), (0, rt, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['win'], sfx_heart(dur - mk['win'], 84, 1.5), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_click(), 0.25, 0.6); S(screech(2.8), 0.5, 0.85)
    L('h1', 'YOIN', "Tiré del freno de emergencia.", gap=0.4)
    tl.marks['title'] = 1.4
    M('stop', 1.6, adv=True); S(sfx_clunk(), tl.t, 0.7)
    dr_ = M('door', 0.6, adv=True); S(doors(), dr_, 0.8); S(sfx_steps(1.2, 3.0), dr_ + 0.8, 0.45)
    L('h2', 'YOIN', "Bajé al andén. El banco estaba vacío. Y el tren arrancó sin hacer ruido.", gap=0.6)
    jf = M('jefe', 1.2, adv=True); S(sfx_steps(2.0, 2.4), jf - 0.6, 0.45)
    L('j1', 'JEFE', "¿Y usted de dónde salió? Esta estación está cerrada desde el noventa y dos.", gap=0.3)
    L('y1', 'YO', "Me bajé del tren de las once y cuarenta.", gap=0.4)
    L('j2', 'JEFE', "Ese tren no para, muchacho. Se lleva a uno… y deja a otro esperando.", gap=0.4)
    M('bench', 0.6, adv=True); S(sfx_steps(1.0, 3.0), tl.t - 0.4, 0.4)
    L('h3', 'YOIN', "En el banco había quedado la valija de la señora. La etiqueta decía: Martín.", gap=0.4)
    tk = M('tick', 0.6, adv=True); S(clockclunk(), tk, 0.9)
    L('h4', 'YOIN', "Y el reloj, por primera vez, se movió.", gap=0.3)
    hn = M('horn', 0.5, adv=True); S(horn(2.6), hn, 0.75)
    L('w1', 'SRAW', "Mañana a las once y cuarenta, Martín. Le toca esperar a usted.", gap=0.9)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95); S(horn(1.2, 1.0, far=False), sg, 0.5)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos te volverías a subir?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    nt = night(dur, 830) * envelope(dur, [(0, 0), (mk['door'], 0), (mk['door'] + 0.6, 1), (dur, 1)])
    ck = clacks(mk['stop'] + 0.2, 0.5, 831)
    dr = drone(dur, 34.6, 330, 832)
    drg = envelope(dur, [(0, 1.1), (mk['stop'], 0.7), (mk['jefe'], 0.5), (mk['bench'], 0.9), (mk['tick'], 1.1), (mk['sting'], 1.4), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 833)
    sgg = envelope(dur, [(0, 0.8), (mk['stop'], 0.3), (mk['jefe'], 0.1), (mk['bench'], 0.6), (mk['tick'], 1.0), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    beds = [(0, nt, 1.0), (0, ck, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['bench'], sfx_heart(dur - mk['bench'], 80, 1.5), 0.5)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
