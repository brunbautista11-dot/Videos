#!/usr/bin/env python3
"""EL PEAJE — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN':  ('es-UY-MateoNeural',     '-4%',  '-2Hz',  'inner',  1.0,  'in'),
 'YO':    ('es-UY-MateoNeural',     '+4%',  '+0Hz',  'room',   0.9,  'yo'),
 'COSA':  ('es-PY-MarioNeural',     '-16%', '-12Hz', 'door',   1.05, 'cosa'),
 'DOBLE': ('es-UY-MateoNeural',     '-14%', '-8Hz',  'door',   1.05, 'doble'),
 'DOBLEC':('es-UY-MateoNeural',     '-16%', '-10Hz', 'close',  1.1,  'doble'),
 'GRAC':  ('es-AR-ElenaNeural',     '-2%',  '-2Hz',  'radio',  0.95, 'tel'),
 'RAMON': ('es-AR-TomasNeural',     '-8%',  '-8Hz',  'room',   0.95, 'ramon'),
})

def coin():
    o = np.zeros(int(1.2 * SR))
    for i, at in enumerate((0, 0.09, 0.15, 0.19)):
        k = tone(3200 + 300 * i, 0.4, 0.05, h=((1.5, .4), (2.3, .2))) * 0.18 * (1 - i * .2); s = int(at * SR); o[s:s + len(k)] += k
    return reverb(o, 0.5, 0.2, seed=601)
def window_down(d=1.4):
    t = np.arange(int(d * SR)) / SR
    y = bp(noise(d), 200, 1500) * 0.25 * np.sin(np.pi * t / d) + signal.sawtooth(2 * np.pi * 90 * t) * 0.05 * np.sin(np.pi * t / d)
    return reverb(lp(y, 2000), 0.5, 0.2, seed=602)
def idle(d, seed=603): return engine(d, 26.0, seed, 0.6) * 0.8
def road(d, seed=604):
    r = np.random.default_rng(seed); return lp(r.standard_normal((int(d * SR), 2)), 400) * 1.2 + bp(r.standard_normal((int(d * SR), 2)), 600, 3000) * 0.08

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    W(0.2)
    L('h1', 'YOIN', "Son las tres de la mañana. Y es la cuarta vez que este auto pasa por mi cabina. Siempre para el mismo lado.", gap=0.1)
    tl.marks['title'] = 4.4
    L('h2', 'YOIN', "Trabajo de noche en el peaje de la ruta nueve. A esta hora pasan dos o tres camiones. Nada más.", gap=0.4)
    wd = M('win', 0.4, adv=True); S(window_down(), wd, 0.7)
    L('h3', 'YOIN', "El conductor bajó la ventanilla y me dio una moneda. Una moneda vieja. De las que ya no existen.", gap=0.5)
    S(coin(), tl.t - 2.6, 0.8)
    L('y1', 'YO', "Señor... ¿usted no pasó recién?", gap=0.5)
    L('c1', 'COSA', "Nunca llego. Levantame la barrera.", gap=0.5)
    bk = M('back', 0.5, adv=True); S(sfx_riser(2.5), bk, 0.35)
    L('h4', 'YOIN', "Entonces vi que en el asiento de atrás iba alguien más. Con la misma campera del peaje que tengo yo.", gap=0.3)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    car = idle(dur) * envelope(dur, [(0, 0.3), (2.0, 1.0), (dur, 1.0)])
    amb = wind(dur, 605, 400) * 0.8 + crickets(dur, 606) * 0.7 + roomtone(dur, 50, 607) * 0.3
    dr = drone(dur, 34.6, 360, 608)
    drg = envelope(dur, [(0, 0.7), (mk['win'], 0.5), (mk['back'], 1.0), (mk['sting'], 1.2), (dur, 0.6)])
    sgs = strings(dur, (277.2, 293.7, 415.3), 609)
    sgg = envelope(dur, [(0, 0.2), (mk['win'], 0.3), (mk['back'], 1.0), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, car, 1.0), (0, amb, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (mk['win'], sfx_heart(dur - mk['win'], 76, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    L('h1', 'YOIN', "No levanté la barrera. El auto se quedó ahí, con el motor andando. Diez minutos. Veinte.", gap=0.3)
    tl.marks['title'] = 1.0
    cl_ = M('call', 0.4, adv=True); S(static(0.5), cl_, 0.4)
    L('h2', 'YOIN', "Llamé por radio a la central.", gap=0.1)
    L('g1', 'GRAC', "Peaje nueve, ¿qué pasa?", gap=0.3)
    L('y1', 'YO', "Hay un auto gris en el carril dos que no se va. Ya pasó cuatro veces.", gap=0.3)
    L('g2', 'GRAC', "Martín... en la cámara de tu carril no hay ningún auto. Se ve la cabina. Y la cabina está vacía.", gap=0.4)
    mn = M('mon', 0.4, adv=True); S(sfx_beep(800), mn, 0.4)
    L('h3', 'YOIN', "Miré el monitor. Era cierto. No estaba el auto. Y no estaba yo.", gap=0.3)
    dr_ = M('door', 0.5, adv=True); S(sfx_creak(1.0), dr_, 0.5); S(sfx_slam(), dr_ + 1.3, 0.3)
    L('h4', 'YOIN', "Ahí se abrió la puerta de atrás. El de mi campera se bajó. Y vino caminando hacia la cabina.", gap=0.3)
    S(sfx_steps(3.0, 2.2), dr_ + 1.6, 0.5)
    L('c1', 'DOBLE', "Cambiamos, Martín. Ahora te toca viajar a vos.", gap=0.6)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    car = idle(dur, 610)
    amb = wind(dur, 611, 400) * 0.8 + crickets(dur, 612) * 0.6
    dr = drone(dur, 32.7, 340, 613)
    drg = envelope(dur, [(0, 0.8), (mk['call'], 0.5), (mk['mon'], 1.0), (mk['sting'], 1.2), (dur, 0.6)])
    sgs = strings(dur, (246.9, 261.6, 370.0), 614)
    sgg = envelope(dur, [(0, 0.3), (mk['call'], 0.1), (mk['mon'], 0.8), (mk['sting'], 1.3), (mk['sting'] + 0.2, 0)])
    beds = [(0, car, 1.0), (0, amb, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 84, 2.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    tl.marks['title'] = 1.2
    S(sfx_click(), 0.3, 0.8)
    L('h1', 'YOIN', "Trabé la puerta de la cabina. Él golpeó el vidrio. Tres veces. Con la misma mano con la que yo cobro.", gap=0.5)
    S(sfx_knock(3, 0.6, 0.8), tl.T('h1')['start'] + 2.6, 0.8)
    dk = M('dark', 0.4, adv=True); S(sfx_clunk(), dk, 0.8)
    L('h2', 'YOIN', "Después se apagaron todas las luces del peaje. Y cuando volvieron, el auto ya no estaba. Él tampoco.", gap=0.4)
    tl.marks['back'] = round(tl.T('h2')['start'] + 2.4, 3); S(sfx_clunk(0.6), tl.marks['back'], 0.6); S(sfx_buzz(1.0), tl.marks['back'] + 0.1, 0.2)
    dy = M('day', 0.6, adv=True); S(sfx_whoosh(0.8), dy - 0.2, 0.5)
    L('h3', 'YOIN', "Al amanecer llegó don Ramón, el del turno de día.", gap=0.3)
    L('r1', 'RAMON', "¿Noche larga, gurí? ¿Te pasó el auto gris? A todos los del turno noche les pasa. El último que le levantó la barrera... no volvió más.", gap=0.3)
    dv = M('drive', 0.6, adv=True); S(sfx_whoosh(0.8), dv - 0.2, 0.5)
    L('h4', 'YOIN', "Me fui a mi casa manejando. Por la ruta nueve. Sin parar.", gap=0.3)
    L('h5', 'YOIN', "Y en un momento sentí que alguien respiraba. En el asiento de atrás.", gap=0.5)
    tn = M('turn', 0.3, adv=True)
    L('c1', 'DOBLEC', "Nunca llegamos, Martín.", gap=0.3)
    sg = M('sting', 0.4, adv=True); S(sfx_sting(0.9), sg, 0.85)
    ec = M('endcard', 1.3, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos le hubieras levantado la barrera?", gap=0.5)
    W(3.2); dur = tl.t; mk = tl.marks
    amb = (wind(dur, 615, 400) * 0.8 + crickets(dur, 616) * 0.6) * envelope(dur, [(0, 1), (mk['day'], 1), (mk['day'] + .1, 0.3), (mk['drive'], 0.3), (mk['drive'] + .1, 0), (dur, 0)])
    car = idle(dur, 617) * envelope(dur, [(0, 0.6), (mk['dark'], 0.6), (mk['dark'] + 0.2, 0), (dur, 0)])
    rd = (road(dur) + engine(dur, 38.0, 618, 0.5) * 0.6) * envelope(dur, [(0, 0), (mk['drive'], 0), (mk['drive'] + .1, 1), (dur, 1)])
    dr = drone(dur, 36.7, 340, 619)
    drg = envelope(dur, [(0, 0.9), (mk['day'], 0.2), (mk['drive'], 0.5), (mk['turn'], 1.0), (mk['sting'], 1.1), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 466.2), 620)
    sgg = envelope(dur, [(0, 0.6), (mk['dark'], 0.9), (mk['day'], 0.0), (mk['turn'] - 2, 0.3), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    warm = strings(dur, (261.6, 329.6, 392.0), 621) * envelope(dur, [(0, 0), (mk['day'], 0), (mk['day'] + 1.5, 0.4), (mk['drive'] + 2, 0.2), (mk['turn'] - 2, 0)])
    beds = [(0, amb, 1.0), (0, car, 1.0), (0, rd, 0.8), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, warm, 1.0), (0, sfx_heart(mk['day'], 100, 1.0), 0.5)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
