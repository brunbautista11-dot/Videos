#!/usr/bin/env python3
"""EL ROLLO — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN': ('es-UY-ValentinaNeural', '-4%',  '-1Hz', 'inner',   1.0,  'in'),
 'YO':   ('es-UY-ValentinaNeural', '+2%',  '+0Hz', 'room',    0.9,  'yo'),
 'FOTC': ('es-PY-MarioNeural',     '-18%', '-9Hz', 'close',   1.1,  'cosa'),
 'FOTW': ('es-PY-MarioNeural',     '-16%', '-8Hz', 'whisper', 1.1,  'cosa'),
 'FOTR': ('es-PY-MarioNeural',     '-14%', '-8Hz', 'radio',   1.0,  'cosa'),
 'CARO': ('es-AR-ElenaNeural',     '+2%',  '+0Hz', 'radio',   0.95, 'tel'),
 'FER':  ('es-AR-TomasNeural',     '-2%',  '-4Hz', 'room',    0.95, 'fer'),
})

def room(x, seed=701): return reverb(x, 0.6, 0.22, pre=0.008, dark=4000, seed=seed)
def drip(): return room(add(tone(1800, 0.12, 0.02) * 0.25, tone(900, 0.1, 0.03) * 0.15), 702)
def drips(dur, seed=703, rate=0.6):
    r = np.random.default_rng(seed); o = np.zeros(int((dur + 1) * SR)); t = 0.5; d = drip()[:, 0]
    while t < dur:
        s = int(t * SR); o[s:s + len(d)] += d[:len(o) - s] * r.uniform(0.5, 1.0); t += r.uniform(0.6, 1.8) / rate
    return st(o[:int(dur * SR)])
def ticks(dur, g=1.0):
    o = np.zeros(int(dur * SR)); k = add(tone(2600, 0.03, 0.004) * 0.3, nb(0.02, 2000, 7000, 0.003, 0.4))
    for i in range(int(dur)):
        s = int(i * SR); o[s:s + len(k)] += k[:len(o) - s] * g
    return room(o, 704)[:len(o)]
def buzz(dur):
    t = np.arange(int(dur * SR)) / SR
    return st(signal.sawtooth(2 * np.pi * 100 * t) * 0.025 + bp(np.random.default_rng(705).standard_normal(len(t)), 2500, 7000) * 0.012)
def slosh(d=1.2):
    t = np.arange(int(d * SR)) / SR
    return room(lp(noise(d), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.6 * t)) ** 2 * np.sin(np.pi * t / d) * 0.5, 706)
def switch(): return room(add(nb(0.03, 1000, 6000, 0.004, 0.9), tone(180, 0.12, 0.02) * 0.6), 707)
def shutter():
    a = nb(0.025, 1500, 8000, 0.004, 0.9); b = nb(0.03, 800, 5000, 0.006, 0.7); o = np.zeros(int(0.5 * SR))
    o[:len(a)] += a; s = int(0.07 * SR); o[s:s + len(b)] += b
    t = np.arange(int(0.3 * SR)) / SR; w = bp(noise(0.3), 1500, 4000) * 0.12 * np.sin(np.pi * t / 0.3); s = int(0.15 * SR); o[s:s + len(w)] += w
    return room(o, 708)
def flashpop():
    d = 1.3; t = np.arange(int(d * SR)) / SR
    wh = np.sin(2 * np.pi * np.cumsum(2500 + 5000 * t / d) / SR) * 0.05 * (t < 1.0) * np.minimum(1, t / 0.2)
    o = wh.copy(); p = add(nb(0.08, 500, 6000, 0.015, 1.2), tone(90, 0.3, 0.05) * 0.8); s = int(1.0 * SR); o[s:s + len(p)] += p[:len(o) - s]
    return room(o, 709)
def ringf(d=1.8):
    t = np.arange(int(d * SR)) / SR
    return st(lp(np.sin(2 * np.pi * 425 * t) * 0.16 * ((t % 1.2) < 0.6), 3000))
def phone_snap():
    o = np.zeros(int(0.4 * SR)); a = nb(0.04, 2000, 8000, 0.006, 0.7); o[:len(a)] += a; s = int(0.06 * SR); o[s:s + len(a)] += a * 0.6
    return st(o)
def birds(d, seed=710):
    r = np.random.default_rng(seed); o = np.zeros(int(d * SR))
    for i in range(int(d * 1.5)):
        s = int(r.uniform(0, d - 0.5) * SR); n = int(0.12 * SR); tt = np.arange(n) / SR; f = r.uniform(2500, 4200)
        o[s:s + n] += np.sin(2 * np.pi * np.cumsum(f + 900 * np.sin(2 * np.pi * 18 * tt)) / SR) * np.sin(np.pi * tt / 0.12) * 0.04
    return st(o)

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(slosh(1.4), 0.0, 0.6)
    L('h1', 'YOIN', "Esta foto me la sacaron anoche. Mientras dormía. Y la cámara estaba en mi cajón.", gap=0.25)
    tl.marks['title'] = 3.2
    L('h2', 'YOIN', "La compré el domingo en la feria. Una cámara vieja, con un rollo adentro. Lo revelé en mi baño.", gap=0.5)
    ln = M('line', 0.3, adv=True); S(sfx_steps(1.0, 2.5), ln - 0.2, 0.35)
    L('h3', 'YOIN', "Las primeras eran de una calle cualquiera. Después, la puerta de mi edificio. Después, la de mi apartamento.", gap=0.0)
    la = M('last', 0.5, adv=True); S(slosh(1.6), la, 0.7); S(sfx_riser(2.4), la + 0.4, 0.35)
    L('h4', 'YOIN', "Y la última era de ahora. Yo, revelando.", gap=0.4)
    L('h5', 'YOIN', "Y una mano en mi hombro.", gap=0.4)
    fl = M('flick', 0.3, adv=True); S(sfx_flicker(1.2), fl, 0.5)
    L('c1', 'FOTC', "Quedate quieta. Que salga nítida.", gap=0.5)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    dr = drone(dur, 34.6, 360, 711)
    drg = envelope(dur, [(0, 0.7), (mk['line'], 0.6), (mk['last'], 1.0), (mk['sting'], 1.3), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 712)
    sgg = envelope(dur, [(0, 0.2), (mk['line'], 0.1), (mk['last'], 0.7), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, drips(dur, 713), 1.0), (0, ticks(dur), 1.0), (0, buzz(dur), 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['last'], sfx_heart(dur - mk['last'], 78, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(switch(), 0.05, 0.9); S(sfx_flicker(0.4), 0.1, 0.4)
    L('h1', 'YOIN', "Prendí la luz blanca. Las fotos se velaron. Quedaron todas negras.", gap=0.35)
    tl.marks['title'] = 1.0
    L('h2', 'YOIN', "No había nadie. Solo la cámara, en la mesada.", gap=0.5)
    c = M('count', 0.4, adv=True)
    for i in range(2): S(shutter(), c + 0.2 + i * 1.1, 0.8)
    tl.marks['n35'] = round(c + 0.25, 3); tl.marks['n36'] = round(c + 1.35, 3)
    L('h3', 'YOIN', "Y el contador avanzó solo. Treinta y seis.", gap=0.2)
    cl_ = M('call', 0.5, adv=True)
    L('h4', 'YOIN', "Llamé a Caro.", gap=0.0); S(ringf(1.8), tl.t + 0.1, 0.5); W(1.6)
    L('c1', 'CARO', "¿Negra, con una correa roja? No la uses. A mi primo le pasó lo mismo.", gap=0.2)
    L('y1', 'YO', "¿Y qué le pasó?", gap=0.3)
    L('c2', 'CARO', "Nada malo. Pero desde entonces no sale en ninguna foto.", gap=0.3)
    S(static(0.4), tl.t + 0.05, 0.4)
    fl = M('flash', 0.5, adv=True); S(flashpop(), fl - 1.0, 0.9)
    L('h5', 'YOIN', "Y el flash se disparó solo.", gap=0.3)
    mi = M('mirror', 0.4, adv=True); S(sfx_riser(2.0), mi - 0.6, 0.35)
    L('h6', 'YOIN', "En el espejo, yo no estaba. Estaba él. Con la cámara.", gap=0.3)
    L('f1', 'FOTC', "Una más. La última del rollo.", gap=0.5)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95); S(flashpop(), sg - 1.0, 0.6)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    dr = drone(dur, 32.7, 340, 721)
    drg = envelope(dur, [(0, 0.8), (mk['call'], 0.4), (mk['flash'], 1.0), (mk['sting'], 1.2), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 722)
    sgg = envelope(dur, [(0, 0.3), (mk['call'], 0.0), (mk['mirror'], 0.8), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, drips(dur, 723), 1.0), (0, roomtone(dur, 50, 724), 0.6), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 84, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    tl.marks['title'] = 1.2
    S(sfx_whoosh(0.6), 0.1, 0.5)
    s1, e1 = L('h1', 'YOIN', "Agarré el celular y le saqué una foto al espejo.", gap=0.25)
    sn = M('snap', 0.3, adv=True); S(phone_snap(), sn, 0.9); S(sfx_hiss(0.6), sn, 0.4)
    L('h2', 'YOIN', "Con el flash, volví a aparecer en el espejo. Y él ya no estaba.", gap=0.6)
    lk = M('look', 0.4, adv=True); S(sfx_riser(1.6), lk, 0.3)
    L('h3', 'YOIN', "Miré la foto. Él estaba ahí. Adentro. Mirándome.", gap=0.3)
    L('f1', 'FOTR', "Gracias. Hacía años que nadie me sacaba una.", gap=0.5)
    dy = M('day', 0.6, adv=True); S(sfx_whoosh(0.8), dy - 0.2, 0.5)
    L('h4', 'YOIN', "Al otro día devolví la cámara en la feria.", gap=0.3)
    L('r1', 'FER', "¿La devolvés? Siempre vuelve. Ya la vendí catorce veces.", gap=0.3)
    nt = M('night', 0.6, adv=True); S(sfx_whoosh(0.8), nt - 0.2, 0.5)
    L('h5', 'YOIN', "Esa noche miré la galería. En todas mis fotos, él está atrás. Cada vez más cerca.", gap=0.4)
    cm = M('cam', 0.4, adv=True); S(phone_snap(), cm, 0.5)
    L('f2', 'FOTW', "Sonreí.", gap=0.6)
    sg = M('sting', 0.35, adv=True); S(sfx_sting(0.9), sg, 0.9)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos borrarías las fotos?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    dr = drone(dur, 36.7, 340, 731)
    drg = envelope(dur, [(0, 0.9), (mk['day'] - 0.3, 0.9), (mk['day'], 0.15), (mk['night'], 0.15), (mk['night'] + 0.3, 0.7), (mk['sting'], 1.2), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 732)
    sgg = envelope(dur, [(0, 0.5), (mk['look'], 0.9), (mk['day'], 0.0), (mk['night'] + 2, 0.4), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    warm = strings(dur, (261.6, 329.6, 392.0), 733) * envelope(dur, [(0, 0), (mk['day'], 0), (mk['day'] + 1, 0.4), (mk['night'], 0)])
    dayg = envelope(dur, [(0, 0), (mk['day'], 0), (mk['day'] + .2, 1), (mk['night'] - .2, 1), (mk['night'], 0), (dur, 0)])
    bath = envelope(dur, [(0, 1), (mk['day'] - .2, 1), (mk['day'], 0), (dur, 0)])
    beds = [(0, drips(dur, 734) * bath, 1.0), (0, crowd(dur, 735) * dayg, 1.0), (0, birds(dur) * dayg, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, warm, 1.0), (0, sfx_heart(mk['day'], 96, 1.0), 0.5)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
