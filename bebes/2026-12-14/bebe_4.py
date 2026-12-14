"""bebe-4 — Animales de la selva (estímulo): mono, león, elefante, jirafa y loro, que asoman de atrás de las hojas.
Lalo es el explorador y Pompi lo acompaña. Pausas de 1,2 s para que el bebé adivine."""
import math
from baby import *

NAME = 'bebe-4'
AN = ['mono', 'leon', 'elefante', 'jirafa', 'loro']

def build(tl):
    import baby_audio as ba
    ba.VO['LO'] = ('es-MX-DaliaNeural', '+2%', '+42Hz', 'dry', 1.0, 'n')   # el loro
    tl.S(ba.sfx_twinkle('D'), 0.05)
    tl.L('h1', 'L', '¡Vamos a la selva!', gap=0.15)
    tl.L('h2', 'A', '¿Quién está ahí?', gap=0.3)
    tl.M('a0', gap=0.2); tl.L('q0', 'M', '¿Quién se esconde?', gap=0.5); tl.W(1.2)
    tl.L('n0', 'M', '¡El mono!', gap=0.1)
    tl.L('s0', 'MC', '¡U, u, a, a!', gap=0.35); tl.S(ba.sfx_boing(0.8), tl.lines[-1]['start'])
    tl.L('e0', 'L', '¡U, u, a, a!', gap=0.3); tl.W(0.5)
    tl.M('a1', gap=0.2); tl.L('n1', 'M', '¡El león!', gap=0.9)
    tl.L('d1', 'M', 'El león hace...', gap=0.3)
    tl.L('s1', 'MC', '¡Grrr!', gap=0.6); tl.W(0.6)
    tl.M('a2', gap=0.2); tl.L('n2', 'M', '¡El elefante!', gap=0.9)
    tl.M('trunk', gap=0.3); tl.S(ba.sfx_trumpet('F', 0.9), tl.t + 0.3)
    tl.L('s2', 'MC', '¡Pruuu!', gap=2.0); tl.W(0.5)
    tl.M('a3', gap=0.2); tl.L('q3', 'M', '¿Quién es tan alta?', gap=0.9); tl.W(1.2)
    tl.L('n3', 'M', '¡La jirafa!', gap=0.1)
    tl.M('neck', gap=0.2); tl.S(ba.sfx_slide_up(0.8), tl.t + 0.2)
    tl.L('s3', 'MS', 'Cuello laaargo.', gap=0.3); tl.W(0.6)
    tl.M('a4', gap=0.2); tl.S(ba.sfx_chirp(3, 2200), tl.t + 0.2)
    tl.L('n4', 'M', '¡El loro!', gap=0.9)
    tl.L('s4', 'L', '¡Hola, loro!', gap=0.3)
    tl.L('r4', 'LO', '¡Hola, loro!', gap=0.3); tl.W(0.4)
    tl.M('fin', gap=0.2); tl.S(ba.sfx_twinkle('A'), tl.t + 0.2)
    tl.L('o1', 'M', '¡Chau, selva!', gap=0.4)
    tl.L('o2', 'L', '¡Chau, chau!', gap=0.3)
    dur = tl.t + 1.6
    return dur, [(0, ba.song_bed(dur, 'D', 98, prog=(0, 4, 5, 3), lead='uke', comp='arp', seed=171,
                                 melody=[(0, 1, 1), (0, 1, 1), (4, 1, 1), (4, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 2),
                                         (3, 1, 1), (2, 1, 1), (1, 1, 1), (2, 1, 1), (0, 1, 4)], gain_lead=0.6), 1.0)]

def line(cue, id): return next(l for l in cue['lines'] if l['id'] == id)

def jungle(ctx, t):
    background(ctx, t, '#bdeeff', '#eafbd8', dots=['#ffffff', '#fff3a8'], seed=7)
    sun(ctx, 620, 210, 75, t)
    for x, c in ((-40, '#3fae5a'), (1120, '#3fae5a')):     # copas de árboles a los costados
        for dx, dy, r in ((0, 200, 230), (60, 420, 200), (-30, 600, 190)): ctx.set_source_rgba(*rgb(c)); ctx.arc(x + (dx if x < 0 else -dx), dy, r, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(*rgb('#a0724a')); ctx.rectangle(0, 600, 70, 1000); ctx.fill(); ctx.rectangle(W - 70, 600, 70, 1000); ctx.fill()
    ctx.set_line_width(12); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i, x in enumerate((180, 300, 790, 900)):   # lianas
        ctx.set_source_rgba(*rgb('#5cbf63')); ctx.move_to(x, 0); ctx.curve_to(x + 30 * math.sin(t * 0.6 + i), 150, x - 20, 260, x + 10 * math.sin(t * 0.6 + i), 340 + 40 * (i % 2)); ctx.stroke()
        leaf(ctx, x + 10 * math.sin(t * 0.6 + i), 340 + 40 * (i % 2), 70, 3.14, '#6fd36b')
    ground(ctx, 1480, '#8fd673', t, wave=8)

def leaves_front(ctx, t):
    for x, s, r, c in ((250, 330, -0.75, '#2fa04a'), (380, 400, -0.35, '#3dbb5c'), (540, 410, 0.0, '#2fa04a'), (700, 400, 0.35, '#3dbb5c'), (830, 330, 0.75, '#2fa04a')):
        leaf(ctx, x, 1660, s, r + 0.03 * math.sin(t * 1.2 + x), c)

def rise(t, a, b):
    """0 = escondido, 1 = arriba. Sube en a; baja en b (el siguiente empieza a subir enseguida)"""
    return ease((t - a) / 1.3) * (1 - ease((t - b + 0.5) / 0.9))

def draw(ctx, t, cue):
    mk = cue['marks']; jungle(ctx, t)
    A = [mk[f'a{i}'] for i in range(5)] + [mk['fin']]
    cur = -1
    for i in range(5):
        if t >= A[i]: cur = i
    if t >= A[5]: cur = 5
    mM = talking(cue, t, 'M') + talking(cue, t, 'MC') + talking(cue, t, 'MS')
    for i, k in enumerate(AN):
        a, b = A[i] - (0.5 if i else 0), A[i + 1] if i < 4 else A[5] + 99
        if k == 'loro':
            kk = ease((t - a) / 1.6)
            if kk <= 0: continue
            x = 540 + 650 * (1 - kk); y = 960 - 250 * (1 - kk) + 20 * math.sin(t * 2)
            if cur == 5: x, y = lerp(x, 800, ease((t - A[5]) / 1.2)), lerp(y, 700, ease((t - A[5]) / 1.2))
            parrot(ctx, x, y, 140 if cur < 5 else lerp(140, 100, ease((t - A[5]) / 1.2)), t, mouth=talking(cue, t, 'LO'), seed=9, wave=1.0 if kk < 1 or cur == 5 else 0.3)
            continue
        kr = rise(t, a, b)
        q = next((l for l in cue['lines'] if l['id'] == f'q{i}'), None)
        if q:   # durante la pregunta solo asoman las orejitas / los cuernitos (pista a propósito)
            n = line(cue, f'n{i}')
            kr = (0.45 * ease((t - a) / 1.0) + 0.55 * ease((t - n['start'] + 0.2) / 1.0)) * (1 - ease((t - b + 0.5) / 0.9))
        if kr <= 0.001: continue
        y = 1000 + 720 * (1 - kr); m = mM if cur == i else 0
        ctx.save(); ctx.rectangle(0, 0, W, 1560); ctx.clip()
        if k == 'mono':
            arms = win(t, line(cue, 's0')['start'] - 0.2, line(cue, 'e0')['end'], 0.3, 0.4)
            monkey(ctx, 540, y - 50 * arms * abs(math.sin(t * 5)), 200, t, mouth=m, seed=1, arms=arms)
        elif k == 'leon': lion(ctx, 540, y, 200, t, mouth=m, seed=2)
        elif k == 'elefante':
            tr = win(t, mk['trunk'] + 0.2, mk['trunk'] + 2.6, 0.6, 0.8)
            elephant(ctx, 540, y, 210, t, mouth=m, seed=3, trunk=tr)
        elif k == 'jirafa':
            nk = ease((t - mk['neck'] - 0.2) / 2.0)
            giraffe(ctx, 540, y - 330 * nk, 170, t, mouth=m, seed=4)
        ctx.restore()
    if cur == 5:   # final: todos asoman juntos
        for j, (kk, x) in enumerate((('mono', 200), ('leon', 420), ('elefante', 650), ('jirafa', 870))):
            kf = ease((t - A[5] - 0.3 - 0.25 * j) / 1.0); yy = 1170 + 450 * (1 - kf)
            if kf <= 0: continue
            ctx.save(); ctx.rectangle(0, 0, W, 1560); ctx.clip()
            if kk == 'mono': monkey(ctx, x, yy, 115, t, seed=1, arms=0.6)
            elif kk == 'leon': lion(ctx, x, yy, 110, t, seed=2)
            elif kk == 'elefante': elephant(ctx, x, yy, 115, t, seed=3, trunk=0.8)
            else:
                giraffe(ctx, x, yy - 150 * kf, 100, t, seed=4)
            ctx.restore()
    leaves_front(ctx, t)
    # Lalo explorador (con sombrerito) y Pompi adelante
    beat = math.sin(t * 2 * math.pi * 98 / 60 / 2)
    wv = 1.0 if (t < A[0] or t > A[5]) else 0
    lj = 40 * abs(math.sin(t * 5)) * win(t, line(cue, 'e0')['start'], line(cue, 'e0')['end'], 0.2, 0.3)
    critter(ctx, 'lalo', 175, 1700 - lj, 125, t, mouth=talking(cue, t, 'L'), seed=5, squash=beat, wave=max(wv, 1.0 if line(cue, 's4')['start'] - 0.3 <= t <= line(cue, 's4')['end'] + 0.3 else 0))
    ctx.set_source_rgba(*rgb('#e8c27a')); ctx.save(); ctx.translate(175, 1700 - lj - 230); ctx.scale(1, 0.3); ctx.arc(0, 0, 120, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.set_source_rgba(*rgb('#f2d08e')); ctx.arc(175, 1700 - lj - 235, 62, math.pi, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(*rgb('#c9894a')); ctx.rectangle(115, 1700 - lj - 250, 120, 16); ctx.fill()
    critter(ctx, 'pompi', 910, 1715, 110, t, mouth=talking(cue, t, 'A'), seed=6, squash=-beat, wave=wv)
    # palabras
    Y = 480
    WD = {0: ('¡U U A A!', '#a8714a', 's0'), 1: ('¡GRRR!', '#e8913a', 's1'), 2: ('¡PRUUU!', '#6f86c9', 'trunk'), 3: ('JIRAFA', '#e3a21a', 'n3'), 4: ('¡HOLA!', '#ff5a5f', 's4')}
    if cur < 0: word(ctx, 'SELVA', W / 2, Y, 190, '#2fa04a', k=pop((t - 0.2) / 0.6))
    elif cur < 5:
        w, c, key = WD[cur]
        ts = mk[key] + 0.3 if key in mk else line(cue, key)['start']
        q = next((l for l in cue['lines'] if l['id'] == f'q{cur}'), None)
        if t >= ts - 0.1: word(ctx, w, W / 2, Y, 170, c, k=pop((t - ts + 0.1) / 0.5))
        elif q and t >= q['start']: word(ctx, '¿?', W / 2, Y, 190, '#7b6cf6', k=pop((t - q['start']) / 0.5))
        else:
            n = line(cue, f'n{cur}')
            if t >= n['start']: word(ctx, {0: 'MONO', 1: 'LEÓN', 2: 'ELEFANTE', 4: 'LORO'}.get(cur, ''), W / 2, Y, 160, c, k=pop((t - n['start']) / 0.5))
    else: word(ctx, '¡CHAU!', W / 2, Y, 180, '#ff5ca8', k=pop((t - A[5] - 0.2) / 0.5))

def lerp(a, b, k): return a + (b - a) * k
