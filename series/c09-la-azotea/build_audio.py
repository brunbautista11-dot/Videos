#!/usr/bin/env python3
"""LA AZOTEA — voces, efectos, música y tiempos de las 3 partes."""
import sys
from audio_core import *

VO.update({
 'YOIN': ('es-UY-ValentinaNeural', '-4%',  '-1Hz',  'inner',  1.0,  'in'),
 'YO':   ('es-UY-ValentinaNeural', '+6%',  '+1Hz',  'far',    0.9,  'yo'),
 'ELV':  ('es-AR-ElenaNeural',     '-14%', '-8Hz',  'close',  1.1,  'elv'),
 'ELVW': ('es-AR-ElenaNeural',     '-16%', '-9Hz',  'whisper', 1.15, 'elvn'),
 'HECD': ('es-UY-MateoNeural',     '-6%',  '-6Hz',  'door',   1.05, 'hecd'),
 'HEC':  ('es-UY-MateoNeural',     '-2%',  '-5Hz',  'far',    0.95, 'hec'),
})

def roof_wind(d, seed=2001, g=1.0):
    w = wind(d, seed, 700) * 0.9 + wind(d, seed + 1, 2200) * 0.25
    return w * g
def flap(d, seed=2003, rate=1.0):
    """sábanas golpeando con el viento"""
    r = np.random.default_rng(seed); o = np.zeros(int((d + 1) * SR)); t = 0.05
    while t < d:
        n = 0.06 + 0.08 * r.random(); y = bp(r.standard_normal(int(n * SR)), 250, 3500) * env_exp(int(n * SR), n / 4) * r.uniform(0.3, 1.0)
        s = int(t * SR); o[s:s + len(y)] += y; t += r.uniform(0.12, 0.6) / rate
    return reverb(o[:int(d * SR)], 0.8, 0.25, seed=seed + 1)[:int(d * SR)] * 0.6
def thunder(d=4.5, g=1.0, seed=2005):
    r = np.random.default_rng(seed); t = np.arange(int(d * SR)) / SR
    crack = bp(r.standard_normal(len(t)), 400, 3000) * np.exp(-t / 0.15) * 0.6
    rum = lp(r.standard_normal(len(t)), 120, 3) * 4 * np.minimum(1, t / 0.3) * np.exp(-t / 1.6) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.3 * t))
    return reverb((crack + rum) * g, 3.0, 0.5, dark=1500, seed=seed + 1)
def handle(n=4):
    o = np.zeros(int((n * 0.22 + 0.6) * SR))
    for i in range(n):
        k = add(tone(420, 0.15, 0.03) * 0.3, nb(0.06, 1200, 6000, 0.01, 0.7), tone(90, 0.2, 0.04) * 0.6)
        s = int(i * 0.22 * SR); o[s:s + len(k)] += k
    return reverb(o, 1.0, 0.3, seed=2007)
def pull_sheet():
    d = 0.7; t = np.arange(int(d * SR)) / SR
    y = bp(noise(d), 500, 6000) * np.sin(np.pi * t / d) ** 1.5 * 0.7
    snap = add(tone(1800, 0.05, 0.008) * 0.3, nb(0.04, 2000, 8000, 0.005, 0.6))
    y[:len(snap)] += snap
    return reverb(y, 0.6, 0.2, seed=2008)
def city(d, seed=2010):
    r = np.random.default_rng(seed); t = np.arange(int(d * SR)) / SR
    y = lp(r.standard_normal((len(t), 2)), 300) * 0.25
    o = np.zeros((len(t), 2))
    for k in range(3):   # autos lejanos
        c = r.uniform(0, d); w = r.uniform(2, 4)
        e = np.exp(-((t - c) / w) ** 2)
        o += (bp(r.standard_normal((len(t), 2)), 200, 900) * 0.25 * e[:, None])
    return y + o
def birds(d, seed=2012):
    r = np.random.default_rng(seed); o = np.zeros(int((d + 1) * SR)); t = 0.3
    while t < d:
        n = 0.08 + 0.1 * r.random(); tt = np.arange(int(n * SR)) / SR; f0 = r.uniform(2500, 4200)
        y = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.3 * np.sin(2 * np.pi * 14 * tt))) / SR) * np.sin(np.pi * tt / n) * 0.08
        s = int(t * SR); o[s:s + len(y)] += y; t += r.uniform(0.2, 1.1)
    return reverb(o[:int(d * SR)], 1.5, 0.4, seed=seed + 1)[:int(d * SR)]

# ================================================================ PARTE 1
def part1():
    tl = TL("p1"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_creak(1.3), 0.2, 0.6)
    L('h1', 'YOIN', "En mi edificio hay una regla. Después de las doce, nadie sube a la azotea.", gap=0.5)
    tl.marks['title'] = 4.4
    L('h2', 'YOIN', "Era la una. Venía tormenta, y mi ropa estaba colgada arriba.", gap=0.6)
    l1 = M('ltn1', 0.2); S(thunder(4.5, 0.5, 2020), l1 + 0.9, 0.6)
    L('h3', 'YOIN', "Las sábanas se volaban como locas con el viento.", gap=0.7)
    L('h4', 'YOIN', "Todas menos una.", gap=0.5)
    st_ = M('still', 0.0)
    L('h5', 'YOIN', "Esa no se movía. Como si alguien la estuviera sosteniendo de atrás.", gap=0.6)
    L('e1', 'ELV', "¿Me ayudás a descolgar, nena?", gap=0.9)
    L('h6', 'YOIN', "Era la voz de doña Elvira, la del octavo.", gap=0.6)
    L('h7', 'YOIN', "Doña Elvira se mudó hace un año.", gap=0.4)
    sg = M('sting', 0.6, adv=True); S(sfx_sting(), sg, 0.95); S(thunder(5, 1.0, 2021), sg + 0.1, 0.9)
    ec = M('endcard', 1.4, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    wd = roof_wind(dur, 2030) * envelope(dur, [(0, 0.5), (2.0, 1.0), (dur, 1.0)])
    fl = flap(dur, 2031) * envelope(dur, [(0, 0.2), (3.0, 1.0), (mk['still'], 1.0), (mk['still'] + 1, 0.6), (dur, 0.6)])
    ct = city(dur) * 0.5
    dr = drone(dur, 36.7, 320, 2032)
    drg = envelope(dur, [(0, 0.6), (mk['still'], 1.0), (tl.T('e1')['start'], 1.3), (mk['sting'], 1.5), (dur, 0.6)])
    sgs = strings(dur, (277.2, 293.7, 415.3), 2033)
    sgg = envelope(dur, [(0, 0.1), (mk['still'], 0.4), (tl.T('h7')['start'], 1.0), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, wd, 1.0), (0, fl, 1.0), (0, ct, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (tl.T('e1')['start'], sfx_heart(dur - tl.T('e1')['start'], 84, 1.5), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 2
def part2():
    tl = TL("p2"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    S(sfx_steps(2.2, 4.2), 0.0, 0.6)
    L('h1', 'YOIN', "Corrí a la escalera. La puerta estaba trancada.", gap=0.5)
    tl.marks['title'] = 1.0
    hd = M('handle', 0.2, adv=True); S(handle(5), hd, 0.9); S(sfx_knock(3, 0.4, 1.1), hd + 1.0, 0.8)
    L('y1', 'YO', "¡Héctor! ¡Abrime, por favor!", gap=0.9)
    L('d1', 'HECD', "No te puedo abrir, Lucía. No hasta que bajen todas las sábanas.", gap=0.6)
    tn = M('turn', 0.5, adv=True); S(sfx_whoosh(0.9), tn, 0.5)
    L('h2', 'YOIN', "Me di vuelta.", gap=0.1)
    L('h3', 'YOIN', "Había más sábanas que antes. Muchas más. En ronda, alrededor mío.", gap=0.5)
    l1 = M('ltn1', 0.3); S(thunder(4.5, 0.6, 2040), l1 + 0.6, 0.6)
    L('h4', 'YOIN', "Y detrás de cada una, había alguien.", gap=0.6)
    L('e1', 'ELV', "Bajalas, nena. Una por una.", gap=0.8)
    sg = M('sting', 0.5, adv=True); S(sfx_sting(), sg, 0.95); S(thunder(5, 1.0, 2041), sg + 0.05, 0.9)
    ec = M('endcard', 1.4, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos qué harías?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    wd = roof_wind(dur, 2050) * envelope(dur, [(0, 1.0), (mk['turn'], 1.0), (mk['turn'] + 1, 0.5), (dur, 0.6)])
    fl = flap(dur, 2051, 1.4) * envelope(dur, [(0, 1.0), (mk['turn'], 1.0), (mk['turn'] + 0.5, 0.2), (dur, 0.2)])
    dr = drone(dur, 34.6, 320, 2052)
    drg = envelope(dur, [(0, 0.9), (mk['handle'], 1.1), (mk['turn'], 1.3), (mk['sting'], 1.5), (dur, 0.6)])
    sgs = strings(dur, (261.6, 277.2, 392.0), 2053)
    sgg = envelope(dur, [(0, 0.3), (mk['turn'], 0.9), (tl.T('e1')['start'], 1.1), (mk['sting'], 1.4), (mk['sting'] + 0.2, 0)])
    beds = [(0, wd, 1.0), (0, fl, 1.0), (0, city(dur, 2054) * 0.4, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, sfx_heart(dur, 100, 1.0), 0.5)]
    mixdown(tl, dur, beds)

# ================================================================ PARTE 3
def part3():
    tl = TL("p3"); M, L, W, S = tl.M, tl.L, tl.W, tl.S
    L('h1', 'YOIN', "Agarré la primera sábana y tiré.", gap=0.4)
    tl.marks['title'] = 1.0
    p1 = M('p1', 0.2, adv=True); S(pull_sheet(), p1, 0.9)
    L('h2', 'YOIN', "Nada. La segunda…", gap=0.5)
    p2 = M('p2', 0.1, adv=True); S(pull_sheet(), p2, 0.9)
    L('h2b', 'YOIN', "nada. La tercera…", gap=0.4)
    p3 = M('p3', 0.1, adv=True); S(pull_sheet(), p3, 0.9)
    L('h2c', 'YOIN', "nada.", gap=0.4)
    cut = M('cut', 0.5, adv=True); S(sfx_whoosh(0.9), cut - 0.2, 0.4)
    L('h3', 'YOIN', "Al final quedaba una sola. La de doña Elvira.", gap=0.4)
    p4 = M('p4', 0.4, adv=True); S(pull_sheet(), p4, 1.0); S(sfx_sting(0.5), p4 + 0.2, 0.5)
    L('h4', 'YOIN', "Atrás había un canasto con mi ropa. Doblada. Y una nota.", gap=0.6)
    L('n1', 'ELVW', "Gracias por subir. Ahora te toca tender a vos.", gap=0.6)
    dn = M('dawn', 0.6, adv=True); S(sfx_creak(1.4), dn + 1.2, 0.7)
    L('c1', 'HEC', "¿Lucía? ¿Con quién hablabas? Pasaste toda la noche acá arriba.", gap=1.6)
    L('y1', 'YO', "Con doña Elvira.", gap=0.4)
    L('c2', 'HEC', "Lucía… Elvira se mudó hace un año.", gap=0.5)
    L('h5', 'YOIN', "Miré para atrás.", gap=0.6)
    sg = M('sting', 0.5, adv=True); S(sfx_sting(), sg, 0.95)
    ec = M('endcard', 1.4, adv=True); S(sfx_whoosh(), ec - 0.2, 0.6)
    L('q', 'YOIN', "¿Vos subirías a la azotea de noche?", gap=0.5)
    W(2.8); dur = tl.t; mk = tl.marks
    wd = roof_wind(dur, 2060) * envelope(dur, [(0, 0.7), (mk['dawn'], 0.7), (mk['dawn'] + 2, 0.25), (mk['sting'], 0.25), (mk['sting'] + 0.1, 0.9), (dur, 0.6)])
    bd = birds(dur) * envelope(dur, [(0, 0), (mk['dawn'] + 1, 0), (mk['dawn'] + 3, 1), (mk['sting'], 1), (mk['sting'] + 0.2, 0), (dur, 0)])
    dr = drone(dur, 32.7, 320, 2062)
    drg = envelope(dur, [(0, 1.0), (mk['p4'], 1.3), (mk['dawn'], 0.3), (tl.T('c2')['start'], 0.6), (mk['sting'], 1.5), (dur, 0.6)])
    sgs = strings(dur, (293.7, 311.1, 440.0), 2063)
    sgg = envelope(dur, [(0, 0.5), (mk['p4'], 1.1), (mk['dawn'], 0.0), (tl.T('c2')['start'], 0.3), (mk['sting'], 1.4), (mk['sting'] + 0.15, 0)])
    warm = strings(dur, (261.6, 329.6, 392.0), 2064) * envelope(dur, [(0, 0), (mk['dawn'], 0), (mk['dawn'] + 2, 0.5), (tl.T('c2')['start'], 0.3), (tl.T('c2')['end'], 0)])
    beds = [(0, wd, 1.0), (0, bd, 1.0), (0, city(dur, 2065) * 0.5, 1.0), (0, dr * drg, 1.0), (0, sgs * sgg, 1.0), (0, warm, 1.0), (0, sfx_heart(mk['dawn'], 96, 1.0), 0.5)]
    mixdown(tl, dur, beds)

if __name__ == "__main__":
    for p in (sys.argv[1:] or ["1", "2", "3"]): {"1": part1, "2": part2, "3": part3}[p]()
