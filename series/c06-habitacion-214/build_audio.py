#!/usr/bin/env python3
"""HABITACIÓN 214 — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN':  ('es-UY-ValentinaNeural', '-4%',  '-2Hz',  'inner',  1.0,  'in'),
 'YO':    ('es-UY-ValentinaNeural', '+2%',  '+1Hz',  'room',   0.9,  'yo'),
 'YOTEL': ('es-UY-ValentinaNeural', '+0%',  '+0Hz',  'radio',  0.95, 'yotel'),
 'SRAT':  ('es-PY-TaniaNeural',     '-18%', '-10Hz', 'radio',  1.0,  'cosa'),
 'SRA':   ('es-PY-TaniaNeural',     '-18%', '-12Hz', 'door',   1.05, 'cosa'),
 'SRAC':  ('es-PY-TaniaNeural',     '-20%', '-12Hz', 'close',  1.1,  'cosa'),
 'GER':   ('es-AR-TomasNeural',     '-6%',  '-6Hz',  'room',   0.95, 'ger'),
})

def bell(d=2.4, seed=701):
    t = np.arange(int(d * SR)) / SR
    g = (((t % 2.0) < 1.0) & (t < d)).astype(float); g = lp(g, 80)
    y = (np.sin(2 * np.pi * 1150 * t) + 0.6 * np.sin(2 * np.pi * 1630 * t)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 22 * t)))
    return reverb(lp(y, 5000) * g * 0.22, 1.0, 0.3, seed=seed)
def pickup(): return reverb(add(tone(140, 0.2, 0.03) * 0.6, nb(0.06, 900, 4000, 0.01, 0.5)), 0.5, 0.2, seed=702)
def page(seed=703):
    r = np.random.default_rng(seed); d = 0.5; t = np.arange(int(d * SR)) / SR
    return reverb(bp(r.standard_normal(len(t)), 1200, 7000) * np.sin(np.pi * t / d) ** 2 * 0.35, 0.5, 0.2, seed=seed)
def keys_jingle(seed=704):
    o = np.zeros(int(1.2 * SR)); r = np.random.default_rng(seed)
    for i in range(7):
        k = tone(r.uniform(2500, 4200), 0.3, 0.04) * 0.12; s = int(r.uniform(0, .5) * SR); o[s:s + len(k)] += k
    return reverb(o, 0.8, 0.3, seed=seed)
def tvstatic(d, seed=705):
    r = np.random.default_rng(seed); return st(bp(r.standard_normal(int(d * SR)), 1000, 8000) * 0.12)
def clock(d, seed=706):
    o = np.zeros(int(d * SR)); t = 0.2; i = 0
    while t < d - .1:
        k = add(tone(1900 if i % 2 else 1500, 0.06, 0.008) * 0.12, nb(0.02, 2000, 6000, 0.003, 0.15)); s = int(t * SR); o[s:s + len(k)] += k; t += 1.0; i += 1
    return reverb(o, 1.0, 0.3, seed=seed)[:int(d * SR)]

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(bell(2.4), 0.0, 0.8)
    L('h1', 'YOIN', "A las tres y cuarto sonó el teléfono de la recepción. Llamaban de la habitación doscientos catorce. Que está clausurada hace años.", gap=0.4)
    tl.marks['title'] = 4.6
    S(bell(2.0, 707), tl.t + 0.1, 0.6)
    L('h2', 'YOIN', "Soy recepcionista de noche en un hotel viejo del centro. El segundo piso está cerrado por obra.", gap=0.6)
    pk = M('pick', 0.4, adv=True); S(pickup(), pk, 0.8)
    L('y1', 'YO', "Recepción, buenas noches.", gap=0.3)
    L('c1', 'SRAT', "Señorita... ¿me sube una toalla? Hace mucho que espero.", gap=0.5)
    L('y2', 'YO', "Señora, esa habitación no está ocupada.", gap=0.4)
    L('c2', 'SRAT', "Sí que está, querida. Fijate en el libro.", gap=0.5)
    bk = M('book', 0.4, adv=True); S(page(), bk, 0.7)
    L('h3', 'YOIN', "Abrí el libro de huéspedes. En la última línea, con mi letra, decía: doscientos catorce, ocupada. Con la fecha de hoy.", gap=0.3)
    ky = M('key', 0.5, adv=True); S(keys_jingle(), ky - 0.2, 0.5)
    L('h4', 'YOIN', "Y la llave de la doscientos catorce ya no estaba en el casillero.", gap=0.3)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    amb = roomtone(dur, 50, 708) * 0.5 + clock(dur) * 0.9
    dr = drone(dur, 34.6, 360, 709)
    drg = envelope(dur, [(0, 0.6), (mk['pick'], 0.6), (mk['book'], 1.0), (mk['sting'], 1.2), (dur, 0.6)])
    sgs = strings(dur, (277.2, 293.7, 415.3), 710)
    sgg = envelope(dur, [(0, 0.2), (mk['pick'], 0.4), (mk['key'], 1.0), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, amb, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['book'], sfx_heart(dur - mk['book'], 76, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_steps(4.0, 2.6), 0.2, 0.5)
    L('h1', 'YOIN', "Subí con la toalla. Por la escalera, porque el ascensor no para en el segundo piso.", gap=0.3)
    tl.marks['title'] = 1.0
    co = M('corr', 0.5, adv=True); S(sfx_click(), co, 0.6)
    L('h2', 'YOIN', "El pasillo estaba lleno de polvo y de plásticos de obra. Pero había huellas. De pies descalzos. Hasta la doscientos catorce.", gap=0.3)
    S(sfx_steps(5.0, 2.0), co + 0.5, 0.35)
    dr_ = M('door', 0.5, adv=True); S(sfx_creak(1.6), dr_, 0.6)
    L('h3', 'YOIN', "La puerta estaba entreabierta. Adentro, una tele prendida. Sin señal.", gap=0.4)
    L('y1', 'YO', "¿Señora? Le traje la toalla.", gap=0.5)
    L('c1', 'SRA', "Dejala en la cama, querida. Y cerrá la puerta, que se escapa el frío.", gap=0.6)
    rg = M('ring', 0.5, adv=True); S(bell(3.0, 711), rg, 0.8)
    L('h4', 'YOIN', "Entonces sonó el teléfono de la habitación. En la pantallita decía: recepción. Pero en recepción no había nadie.", gap=0.5)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    amb = roomtone(dur, 50, 712) * 0.4 + wind(dur, 713, 300) * 0.4 + tvstatic(dur) * envelope(dur, [(0, 0), (mk['door'], 0), (mk['door'] + 0.8, 1), (dur, 1)])
    dr = drone(dur, 32.7, 340, 714)
    drg = envelope(dur, [(0, 0.7), (mk['corr'], 0.9), (mk['door'], 1.0), (mk['sting'], 1.2), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 715)
    sgg = envelope(dur, [(0, 0.3), (mk['door'], 0.6), (mk['ring'], 1.0), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, amb, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 82, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    tl.marks['title'] = 1.0
    S(pickup(), 0.2, 0.8)
    L('h1', 'YOIN', "Atendí.", gap=0.4)
    L('t1', 'YOTEL', "Recepción, buenas noches.", gap=0.5)
    L('h2', 'YOIN', "Era mi propia voz. Diciendo lo mismo que yo, hacía una hora.", gap=0.4)
    L('t2', 'YOTEL', "No suba, señorita. La señora de la doscientos catorce no deja bajar a nadie.", gap=0.4)
    tn = M('turn', 0.5, adv=True); S(sfx_creak(1.2), tn, 0.5)
    L('c1', 'SRAC', "Te quedás conmigo hasta que amanezca, querida.", gap=0.6)
    rn = M('run', 0.4, adv=True); S(sfx_scream_hit(), rn - 0.1, 0.4)
    L('h3', 'YOIN', "Solté el teléfono y corrí. Bajaba un piso... y otra vez el segundo. Y otra vez el segundo.", gap=0.2)
    S(sfx_steps(6.5, 4.6), rn, 0.6)
    dy = M('day', 0.6, adv=True); S(sfx_whoosh(0.8), dy - 0.2, 0.5)
    L('h4', 'YOIN', "Me despertó la luz del día. Estaba en la escalera.", gap=0.3)
    L('g1', 'GER', "¿Sofía? ¿Qué hacés acá? La doscientos catorce la tapiamos hace treinta años. La señora nunca se quiso ir.", gap=0.4)
    nt = M('night', 0.6, adv=True); S(sfx_whoosh(0.8), nt - 0.2, 0.5)
    L('h5', 'YOIN', "Esa noche volví. A las tres y cuarto, sonó el teléfono.", gap=0.3)
    S(bell(2.0, 716), tl.t + 0.1, 0.7); W(1.6); S(pickup(), tl.t, 0.7)
    L('c2', 'SRAT', "Querida... te olvidaste la toalla.", gap=0.4)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(0.9), sg, 0.85)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos hubieras vuelto a trabajar esa noche?", gap=0.5)
    W(3.2); dur = tl.t; mk = tl.marks
    amb = roomtone(dur, 50, 717) * 0.4 + tvstatic(dur, 718) * envelope(dur, [(0, 1), (mk['run'], 1), (mk['run'] + .2, 0), (dur, 0)]) + clock(dur, 719) * envelope(dur, [(0, 0), (mk['night'], 0), (mk['night'] + .1, 1), (dur, 1)])
    dr = drone(dur, 36.7, 340, 720)
    drg = envelope(dur, [(0, 0.9), (mk['run'], 1.1), (mk['day'], 0.2), (mk['night'], 0.6), (mk['sting'], 1.1), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 721)
    sgg = envelope(dur, [(0, 0.5), (mk['turn'], 1.0), (mk['day'], 0.0), (mk['night'] + 2, 0.4), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    warm = strings(dur, (261.6, 329.6, 392.0), 722) * envelope(dur, [(0, 0), (mk['day'], 0), (mk['day'] + 1.5, 0.4), (mk['night'], 0)])
    beds = [(0, amb, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, warm, 1.0), (0, sfx_heart(mk['day'], 104, 1.0), 0.5)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
