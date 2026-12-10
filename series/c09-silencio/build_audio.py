#!/usr/bin/env python3
"""SILENCIO — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN': ('es-AR-TomasNeural',  '-4%',  '-2Hz',  'inner',   1.0,  'in'),
 'YO':   ('es-AR-TomasNeural',  '-2%',  '+0Hz',  'room',    0.9,  'yo'),
 'LEC':  ('es-PY-MarioNeural',  '-18%', '-12Hz', 'close',   1.1,  'lec'),
 'LECW': ('es-PY-MarioNeural',  '-14%', '-10Hz', 'whisper', 1.15, 'cosa'),
 'GRA':  ('es-PY-TaniaNeural',  '-2%',  '+0Hz',  'room',    0.95, 'gra'),
})

def hall(x, seed=2001): return reverb(x, 1.6, 0.3, dark=3200, seed=seed)
def lamp_click(): return hall(add(nb(0.03, 1500, 6000, 0.004, 0.9), tone(1200, 0.05, 0.006) * 0.4, tone(60, 0.25, 0.08) * 0.3), 2002)
def pages(d, rate=6.0, seed=2003):
    r = np.random.default_rng(seed); o = np.zeros(int((d + 1) * SR)); t = 0.0
    while t < d:
        n = 0.12 + 0.06 * r.random(); tt = np.arange(int(n * SR)) / SR
        y = bp(r.standard_normal(len(tt)), 1200, 7000) * np.sin(np.pi * tt / n) ** 1.5 * 0.5 * (0.7 + 0.3 * r.random())
        s = int(t * SR); o[s:s + len(y)] += y; t += (1 / rate) * (0.7 + 0.6 * r.random())
    return hall(o[:int(d * SR)], seed + 1)[:int(d * SR)]
def shh(n=14, d=3.0, seed=2005, g=1.0):
    """muchas voces 'shhh' desde los estantes, en estéreo"""
    r = np.random.default_rng(seed); o = np.zeros((int((d + 2) * SR), 2))
    for i in range(n):
        ln = r.uniform(0.7, 1.4); tt = np.arange(int(ln * SR)) / SR
        y = bp(r.standard_normal(len(tt)), r.uniform(2200, 3000), r.uniform(6000, 8500)) * np.minimum(1, tt / 0.12) * np.exp(-tt / (ln * 0.6)) * r.uniform(0.25, 0.5)
        pan = r.uniform(0.05, 0.95); s = int(r.uniform(0, d) * SR)
        o[s:s + len(y), 0] += y * (1 - pan); o[s:s + len(y), 1] += y * pan
    return reverb(o * g, 1.8, 0.45, dark=5000, seed=seed + 1)
def clock(d, seed=2007):
    o = np.zeros(int((d + 1) * SR)); k = add(nb(0.02, 2000, 6000, 0.003, 0.4), tone(2400, 0.03, 0.004) * 0.15)
    for i in range(int(d)):
        s = int(i * SR); o[s:s + len(k)] += k * (1 if i % 2 else 0.8)
    return hall(o[:int(d * SR)], seed)[:int(d * SR)]
def rain(d, seed=2008):
    r = np.random.default_rng(seed); t = np.arange(int(d * SR)) / SR
    y = lp(hp(r.standard_normal((len(t), 2)), 800), 4500) * 0.12
    drops = (r.random((len(t), 2)) > 0.9994) * r.uniform(0.2, 1, (len(t), 2))
    return y + lp(drops, 3000) * 0.6
def lights_off(n=4, gap=0.9):
    o = np.zeros(int((n * gap + 2) * SR))
    for i in range(n):
        k = add(tone(90, 0.4, 0.06) * 0.8, nb(0.06, 300, 3000, 0.02, 0.7)); s = int(i * gap * SR); o[s:s + len(k)] += k
    return hall(o, 2009)
def birds(d, seed=2010):
    r = np.random.default_rng(seed); o = np.zeros(int((d + 1) * SR)); t = 0.3
    while t < d:
        n = 0.08 + 0.1 * r.random(); tt = np.arange(int(n * SR)) / SR; f0 = r.uniform(2500, 4200)
        y = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.3 * np.sin(2 * np.pi * 14 * tt))) / SR) * np.sin(np.pi * tt / n) * 0.05
        s = int(t * SR); o[s:s + len(y)] += y; t += r.uniform(0.2, 1.0)
    return lp(reverb(o[:int(d * SR)], 1.0, 0.3, seed=seed + 1)[:int(d * SR)], 3500)
def word_t(tl, id, w):
    for x in tl.T(id)['words']:
        if x[0].lower().startswith(w): return x[1]
    return tl.T(id)['start']

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    W(0.3)
    L('h1', 'YOIN', "Eran las nueve. Ya había apagado todo. Y en la mesa cuatro se prendió una lámpara.", gap=0.2)
    lp_ = word_t(tl, 'h1', 'prendi'); tl.marks['lamp'] = lp_; S(lamp_click(), lp_, 0.9)
    tl.marks['title'] = tl.t + 0.1
    L('h2', 'YOIN', "Había un hombre sentado, de espaldas. Con sobretodo. Leyendo.", gap=1.6)
    L('h3', 'YOIN', "La biblioteca cierra a las ocho. Y yo había revisado todas las salas.", gap=0.6)
    L('y1', 'YO', "Disculpe, señor. Estamos cerrando.", gap=0.6)
    M('wait', 0.4); S(pages(0.4, 4, 2011), tl.t + 0.4, 0.5)
    L('l1', 'LEC', "Me falta una página.", gap=1.1)
    pg = M('pages', 0.5, adv=True)
    L('h4', 'YOIN', "No se dio vuelta. Y las hojas del libro empezaron a pasar solas.", gap=0.1)
    S(pages(tl.t - pg + 1.5, 7), pg, 0.8)
    sg = M('sting', 0.9, adv=True); S(sfx_sting(), sg, 0.95); S(lamp_click(), sg - 0.35, 0.8)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    rt = roomtone(dur, 50, 2012) * 0.5; rn = rain(dur) * 0.6; ck = clock(dur) * envelope(dur, [(0, 1), (mk['pages'], 1), (mk['pages'] + 0.5, 0), (dur, 0)])
    dr = drone(dur, 32.7, 300, 2013)
    drg = envelope(dur, [(0, 0.5), (mk['lamp'], 0.9), (mk['wait'], 1.0), (mk['pages'], 1.3), (mk['sting'], 1.5), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 2014)
    sgg = envelope(dur, [(0, 0.1), (mk['lamp'], 0.4), (mk['wait'], 0.6), (mk['pages'], 1.0), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, rt, 1.0), (0, rn, 1.0), (0, ck, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['wait'], sfx_heart(dur - mk['wait'], 78, 1.5), 0.45)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_steps(1.2, 2.4), 0.0, 0.4)
    L('h1', 'YOIN', "Me acerqué y le saqué el libro de las manos.", gap=0.2)
    pl = word_t(tl, 'h1', 'saqu'); tl.marks['pull'] = pl; S(pages(0.5, 8, 2021), pl, 0.7); S(sfx_whoosh(0.4), pl, 0.4)
    tl.marks['title'] = tl.t + 0.1
    L('h2', 'YOIN', "No era una novela. Era el registro de lectores. Nombres a mano, desde mil novecientos veinte.", gap=1.7)
    L('h3', 'YOIN', "La última línea tenía la fecha de hoy. Y el nombre, en blanco.", gap=0.5)
    L('l1', 'LEC', "Firmá, así te podés ir.", gap=0.7)
    of = M('off', 0.6, adv=True); S(lights_off(4, 0.85), of, 0.9)
    L('h4', 'YOIN', "Las luces se apagaron, una estantería por vez.", gap=0.1)
    sh = M('shh', 0.3, adv=True); S(shh(18, 3.5, 2022), sh, 1.0)
    L('h5', 'YOIN', "Y de todos los estantes salía lo mismo.", gap=0.6)
    S(shh(24, 2.5, 2023, 1.2), tl.t + 0.2, 1.0)
    L('l2', 'LECW', "Shhh. Firmá.", gap=1.6)
    sg = M('sting', 0.6, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    rt = roomtone(dur, 50, 2024) * 0.5; rn = rain(dur, 2025) * 0.5
    ck = clock(dur, 2026) * envelope(dur, [(0, 1), (mk['off'], 1), (mk['off'] + 0.2, 0), (dur, 0)])
    dr = drone(dur, 30.9, 300, 2027)
    drg = envelope(dur, [(0, 0.8), (mk['pull'], 1.0), (mk['off'], 1.2), (mk['shh'], 1.3), (mk['sting'], 1.5), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 2028)
    sgg = envelope(dur, [(0, 0.3), (mk['pull'], 0.6), (mk['off'], 0.5), (mk['shh'], 1.0), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, rt, 1.0), (0, rn, 1.0), (0, ck, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 88, 1.3), 0.45)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    tl.marks['run'] = 0.0; S(sfx_steps(12.0, 6.2), 0.0, 0.6); S(sfx_steps(4.5, 2.6), 12.2, 0.45)
    L('h1', 'YOIN', "Corrí hacia la salida. Pasillo, estantería, pasillo.", gap=0.2)
    tl.marks['title'] = tl.t + 0.05
    L('h2', 'YOIN', "Pero el cartel verde estaba cada vez más lejos. Los pasillos se repetían.", gap=1.4)
    L('h3', 'YOIN', "Entonces me acordé del cartel de la entrada. En la biblioteca: silencio.", gap=0.5)
    hd = M('hide', 0.4, adv=True)
    S(sfx_steps(4.5, 1.1), hd + 1.0, 0.35)
    L('l1', 'LECW', "¿Quién está haciendo ruido?", gap=1.3)
    L('h4', 'YOIN', "Me quedé quieto. Sin respirar.", gap=0.6)
    bz = M('buzz', 0.5, adv=True); S(sfx_buzz(1.2), bz, 0.9)
    L('h5', 'YOIN', "Me vibró el celular. Lo apreté contra el pecho.", gap=0.9)
    dn = M('dawn', 1.4, adv=True)
    L('g1', 'GRA', "¿Martín? ¿Pasaste la noche acá?", gap=0.6)
    L('g2', 'GRA', "La mesa cuatro no se usa desde hace años.", gap=0.5)
    tb = M('table', 0.4, adv=True)
    L('h6', 'YOIN', "En la mesa cuatro estaba el registro, abierto. En la última línea, mi nombre. Con mi letra.", gap=0.6)
    sg = M('sting', 0.5, adv=True); S(sfx_sting(), sg, 0.95); S(lamp_click(), sg - 0.1, 0.8)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos volverías a la biblioteca?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    rt = roomtone(dur, 50, 2031) * 0.5
    rn = rain(dur, 2032) * envelope(dur, [(0, 0.5), (mk['dawn'], 0.5), (mk['dawn'] + 0.5, 0), (dur, 0)])
    bd = birds(dur) * envelope(dur, [(0, 0), (mk['dawn'], 0), (mk['dawn'] + 1.5, 1), (mk['sting'], 1), (mk['sting'] + 0.2, 0.3), (dur, 0.3)])
    dr = drone(dur, 34.6, 300, 2033)
    drg = envelope(dur, [(0, 1.1), (mk['hide'], 1.2), (mk['buzz'], 1.4), (mk['dawn'], 0.2), (mk['table'], 0.6), (mk['sting'], 1.5), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 2034)
    sgg = envelope(dur, [(0, 0.8), (mk['hide'], 0.4), (mk['buzz'], 1.0), (mk['dawn'], 0.0), (mk['table'], 0.4), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    warm = strings(dur, (261.6, 329.6, 392.0), 2035) * envelope(dur, [(0, 0), (mk['dawn'], 0), (mk['dawn'] + 1.5, 0.5), (mk['table'], 0.3), (mk['table'] + 1, 0)])
    beds = [(0, rt, 1.0), (0, rn, 1.0), (0, bd, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, warm, 1.0), (0, sfx_heart(mk['dawn'], 100, 1.2), 0.5)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
