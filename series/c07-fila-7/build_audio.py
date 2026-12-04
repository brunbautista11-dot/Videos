#!/usr/bin/env python3
"""FILA 7 — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN':  ('es-UY-MateoNeural',  '-4%',  '-2Hz', 'inner',   1.0,  'in'),
 'YO':    ('es-UY-MateoNeural',  '+4%',  '+0Hz', 'room',    0.9,  'yo'),
 'FIGW':  ('es-AR-TomasNeural',  '-16%', '-10Hz', 'close',  1.1,  'cosa'),
 'ANIB':  ('es-PY-MarioNeural',  '-8%',  '-6Hz', 'room',    0.95, 'anibal'),
 'ANIBW': ('es-PY-MarioNeural',  '-12%', '-6Hz', 'whisper', 1.0,  'anibal'),
 'ANIBF': ('es-PY-MarioNeural',  '-12%', '-8Hz', 'far',     1.1,  'anibalf'),
 'BOL':   ('es-UY-ValentinaNeural', '-2%', '+0Hz', 'room',  0.95, 'bol'),
})

def hall(x, seed=701): return reverb(x, 1.8, 0.35, pre=0.02, dark=3000, seed=seed)
def projector(d, seed=702, g=1.0):
    """film projector clatter: 24 fps shutter ticks + motor"""
    r = np.random.default_rng(seed); n = int(d * SR); t = np.arange(n) / SR
    imp = np.zeros(n); per = SR / 24.0; k = 0.0
    while k < n: imp[int(k)] = 1 + 0.2 * r.standard_normal(); k += per
    tick = bp(lp(imp, 6000) + 0.0, 900, 4500) * 3.0
    mot = signal.sawtooth(2 * np.pi * 48 * t) * 0.05 + np.sin(2 * np.pi * 24 * t) * 0.08
    return st((tick + mot) * g)
def filmscore(d, seed=703):
    """muffled old-movie orchestra with optical crackle"""
    r = np.random.default_rng(seed); n = int(d * SR)
    s1 = strings(d, (196.0, 233.1, 293.7), seed)[:n] * envelope(d, [(0, 1), (d * .5, .4), (d, 1)])
    s2 = strings(d, (174.6, 220.0, 261.6), seed + 1)[:n] * envelope(d, [(0, 0), (d * .5, .8), (d, 0)])
    m = bp(s1 + s2, 300, 3000) * 2.2
    cr = (r.random(n) > 0.9985).astype(float) * r.uniform(.3, 1, n); cr = st(lp(cr, 4000) * 2.5)
    hiss = st(bp(r.standard_normal(n), 2000, 7000) * 0.025)
    return m + cr + hiss
def seat_down(): return hall(add(sfx_creak(0.7)[:, 0], sfx_clunk(0.8)[:, 0][:int(.6 * SR)] * 0, tone(90, 0.4, 0.05) * 0.8, nb(0.06, 600, 4000, 0.01, 0.6)), 704)
def door_creak(d=1.8): return sfx_creak(d)
def stairs(d, rate=1.7): return sfx_steps(d, rate)
def street(d, seed=705):
    r = np.random.default_rng(seed); t = np.arange(int(d * SR)) / SR
    return lp(r.standard_normal((len(t), 2)), 500) * 0.25 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.09 * t))[:, None]

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    L('h1', 'YOIN', "Última función de medianoche. El de la boletería me dijo: sentate donde quieras... menos en la fila siete.", gap=0.25)
    tl.marks['title'] = 2.7
    L('h2', 'YOIN', "La sala estaba vacía. Me senté en la fila seis.", gap=0.4)
    cr = M('creak', 0.5, adv=True); S(sfx_creak(1.2), cr, 0.7); S(seat_down(), cr + 1.0, 0.9)
    W(0.9)
    L('h3', 'YOIN', "A los diez minutos, la butaca de atrás crujió. Alguien se sentó en la fila siete.", gap=0.3)
    ct = M('cut', 0.5, adv=True); S(sfx_flicker(1.0), ct, 0.5); S(sfx_beep(1000, 0.16), ct + 0.5, 0.5); S(sfx_riser(1.8), ct + 0.2, 0.3)
    W(0.8)
    L('h4', 'YOIN', "Y la película cambió. En la pantalla estaba la sala. Yo, de espaldas. Y él... atrás mío.", gap=0.2)
    ln = M('lean', 0.4, adv=True); S(sfx_riser(2.2), ln - 0.6, 0.45)
    L('c1', 'FIGW', "¿No te dijeron que esta fila es mía?", gap=0.4)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    fs = filmscore(dur, 710) * envelope(dur, [(0, 1), (mk['cut'], 1), (mk['cut'] + 0.4, 0), (dur, 0)])
    pj = hall(projector(dur, 711)[:, 0], 712)[:int(dur * SR)] * 0.5
    dr = drone(dur, 34.6, 360, 713)
    drg = envelope(dur, [(0, 0.4), (mk['creak'], 0.8), (mk['cut'], 1.1), (mk['sting'], 1.3), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 714)
    sgg = envelope(dur, [(0, 0), (mk['cut'], 0), (mk['lean'], 0.9), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, fs, 1.0), (0, pj, 1.0), (0, roomtone(dur, 50, 715), 0.6), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['cut'], sfx_heart(dur - mk['cut'], 78, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_steps(3.0, 5.0), 0.0, 0.6)
    L('h1', 'YOIN', "No miré. Corrí por el pasillo hasta la cabina de proyección.", gap=0.15)
    tl.marks['title'] = 0.8
    bo = M('booth', 0.3, adv=True); S(sfx_slam(), bo - 0.25, 0.35); S(sfx_hiss(0.8), bo + 0.4, 0.15)
    W(0.6)
    L('h2', 'YOIN', "El proyector estaba apagado. Frío. Pero la luz seguía saliendo.", gap=0.2)
    an = M('anibal', 0.4, adv=True); S(door_creak(1.6), an, 0.6); S(sfx_steps(1.0, 2.4), an + 0.8, 0.5)
    W(1.0)
    L('a1', 'ANIB', "¿Qué hacés acá, botija? Esta máquina no anda desde el ochenta y dos.", gap=0.2)
    L('y1', 'YO', "Hay alguien en la fila siete.", gap=0.3)
    L('a2', 'ANIB', "Siempre hay alguien en la fila siete. Lo importante es que no te vea la cara.", gap=0.3)
    wn = M('window', 0.4, adv=True); S(sfx_steps(0.8, 3.0), wn, 0.4)
    L('h3', 'YOIN', "Miré por la ventanita. Estaba parado. Mirando para acá.", gap=0.5)
    bm = M('beam', 0.4, adv=True); S(sfx_riser(1.8), bm - 0.8, 0.5); S(sfx_flicker(0.8), bm, 0.4)
    L('c1', 'FIGW', "Ahí estás.", gap=0.3)
    sg = M('sting', 0.35, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    rt = roomtone(dur, 50, 720) * envelope(dur, [(0, 0.3), (mk['booth'], 0.3), (mk['booth'] + .2, 1), (dur, 1)])
    hum = st(np.sin(2 * np.pi * 100 * np.arange(int(dur * SR)) / SR) * 0.04) * envelope(dur, [(0, 0), (mk['booth'], 0), (mk['booth'] + .5, 1), (dur, 1)])
    dr = drone(dur, 32.7, 340, 721)
    drg = envelope(dur, [(0, 0.9), (mk['anibal'], 0.5), (mk['window'], 1.0), (mk['sting'], 1.3), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 722)
    sgg = envelope(dur, [(0, 0.3), (mk['anibal'], 0.0), (mk['window'], 0.8), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, rt, 1.0), (0, hum, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 88, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_whoosh(0.6), 0.1, 0.5)
    L('h1', 'YOIN', "Don Aníbal me agachó detrás del proyector.", gap=0.15)
    tl.marks['title'] = 1.0
    L('a1', 'ANIBW', "No respires. Si te ve la cara... te toca la fila siete.", gap=0.4)
    st_ = M('steps', 0.3, adv=True); S(stairs(3.0, 1.6), st_, 0.9)
    L('h2', 'YOIN', "Escuché pasos en la escalera. La puerta se abrió despacio.", gap=0.6)
    op = M('open', 0.1, adv=True); S(door_creak(2.2), op, 0.8)
    W(1.6)
    L('a2', 'ANIB', "Dejalo al gurí. Me siento yo.", gap=0.2)
    lv = M('leave', 0.4, adv=True); S(sfx_steps(1.6, 2.4), lv, 0.5); S(sfx_slam(), lv + 2.4, 0.8)
    L('h3', 'YOIN', "Don Aníbal salió con él. Y la puerta se cerró.", gap=0.6)
    dy = M('day', 0.6, adv=True); S(sfx_whoosh(0.8), dy - 0.2, 0.5)
    L('h4', 'YOIN', "Al otro día volví a buscarlo.", gap=0.3)
    L('b1', 'BOL', "¿Aníbal? Hoy no vino. En cuarenta años, nunca faltó.", gap=0.3)
    sc = M('screen', 0.5, adv=True); S(sfx_whoosh(0.8), sc - 0.2, 0.5); S(sfx_clunk(0.8), sc + 0.3, 0.6)
    L('h5', 'YOIN', "Y la pantalla se prendió sola.", gap=0.5)
    pt = M('point', 0.4, adv=True)
    L('a3', 'ANIBF', "Te guardé el lugar, botija.", gap=0.3)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(0.9), sg, 0.9); S(seat_down(), sg, 0.9)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos volverías a ese cine?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    rt = roomtone(dur, 50, 730) * envelope(dur, [(0, 1), (mk['day'], 1), (mk['day'] + .1, 0.5), (dur, 0.5)])
    sts = street(dur, 731) * envelope(dur, [(0, 0), (mk['day'], 0), (mk['day'] + .1, 1), (mk['screen'], 1), (mk['screen'] + .1, 0), (dur, 0)])
    pj = hall(projector(dur, 732)[:, 0], 733)[:int(dur * SR)] * 0.5 * envelope(dur, [(0, 0), (mk['screen'] + .3, 0), (mk['screen'] + .8, 1), (dur, 1)])
    dr = drone(dur, 36.7, 340, 734)
    drg = envelope(dur, [(0, 0.9), (mk['leave'], 1.0), (mk['day'], 0.15), (mk['screen'], 0.7), (mk['sting'], 1.1), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 735)
    sgg = envelope(dur, [(0, 0.4), (mk['open'], 0.9), (mk['day'], 0.0), (mk['point'], 0.6), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    warm = strings(dur, (261.6, 329.6, 392.0), 736) * envelope(dur, [(0, 0), (mk['day'], 0), (mk['day'] + 1, 0.35), (mk['screen'], 0)])
    beds = [(0, rt, 1.0), (0, sts, 1.0), (0, pj, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, warm, 1.0), (0, sfx_heart(mk['day'], 96, 1.0), 0.5)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
