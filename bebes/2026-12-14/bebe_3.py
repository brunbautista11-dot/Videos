"""bebe-3 — Grande y chiquito (opuestos, estímulo): pelotas, estrellas, Lalo y Pompi, y el juego de "¡grande! ¡chiquito!".
La palabra GRANDE aparece enorme y la palabra chiquito, chiquitita."""
import math
from baby import *

NAME = 'bebe-3'

def build(tl):
    import baby_audio as ba
    tl.S(ba.sfx_twinkle('G'), 0.05)
    tl.L('h1', 'A', '¡Hola! ¿Jugamos?', gap=0.15)
    tl.L('h2', 'M', '¡Grande y chiquito!', gap=0.3)
    for i, (obj, fem) in enumerate((('pelota', True), ('estrella', True), ('globo', False))):
        un = 'Una' if fem else 'Un'
        tl.M(f'p{i}', gap=0.3)
        tl.L(f'g{i}', 'M', f'{un} {obj}... ¡grande!', gap=0.5)
        tl.S(ba.sfx_grow(True), tl.lines[-1]['words'][-1][1] - 0.3)
        tl.L(f'c{i}', 'MC', f'Y {un.lower()} {obj}... ¡chiquit{"a" if fem else "o"}!', gap=0.9)
        tl.S(ba.sfx_pop(900), tl.lines[-1]['words'][-1][1])
        tl.W(0.3)
    tl.M('p3', gap=0.3)
    tl.L('g3', 'L', '¡Yo soy grande!', gap=0.5)
    tl.L('c3', 'A', '¡Y yo soy chiquito!', gap=0.6); tl.W(0.3)
    tl.M('p4', gap=0.3)
    tl.L('g4', 'L', '¡Graaande!', gap=0.4); tl.S(ba.sfx_grow(True), tl.lines[-1]['start'])
    tl.L('c4', 'L', '¡Chiquitito!', gap=0.6); tl.S(ba.sfx_grow(False), tl.lines[-1]['start'])
    tl.L('x4', 'A', '¡Otra vez!', gap=0.6)
    tl.L('g4b', 'L', '¡Graaande!', gap=0.4); tl.S(ba.sfx_grow(True), tl.lines[-1]['start'])
    tl.L('c4b', 'L', '¡Chiquitito!', gap=0.6); tl.S(ba.sfx_grow(False), tl.lines[-1]['start'])
    tl.M('p5', gap=0.3)
    tl.L('q1', 'M', '¿Y vos? ¡Grande!', gap=0.4); tl.W(1.2)
    tl.L('q2', 'M', '¡Chiquito!', gap=0.1); tl.W(1.2)
    tl.M('fin', gap=0.1); tl.S(ba.sfx_twinkle('C'), tl.t + 0.1)
    tl.L('o1', 'A', '¡Muy bien!', gap=0.2)
    tl.L('o2', 'L', '¡Chau, chau!', gap=0.35)
    dur = tl.t + 1.6
    return dur, [(0, ba.song_bed(dur, 'G', 100, prog=(0, 3, 4, 0), lead='xylo', comp='uke', seed=161,
                                 melody=[(0, 1, 1), (4, 1, 1), (4, 1, 1), (2, 1, 1), (3, 1, 1), (3, 1, 1), (1, 1, 2),
                                         (2, 1, 1), (4, 1, 1), (3, 1, 1), (1, 1, 1), (0, 1, 4)], gain_lead=0.55), 1.0)]

def line(cue, id): return next(l for l in cue['lines'] if l['id'] == id)
def last_word(cue, id): return line(cue, id)['words'][-1][1]

def room(ctx, t):
    background(ctx, t, '#ffe4f1', '#fff7e0', dots=['#ffffff', '#ffd1e6'], seed=5)
    for i in range(7):   # guirnalda de banderitas
        x = 60 + i * 160; y = 150 + 25 * math.sin(i * 0.9)
        ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#7cc6fe', '#9be07a'][i % 4])); ctx.move_to(x - 40, y); ctx.line_to(x + 40, y + 6); ctx.line_to(x + 2, y + 80); ctx.close_path(); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.8); ctx.set_line_width(4); ctx.move_to(0, 140)
    for x in range(0, W + 40, 40): ctx.line_to(x, 140 + 25 * math.sin(x / 160 * 0.9 * 1.0) + 8)
    ctx.stroke()
    ground(ctx, 1520, '#ffd3a1', t, wave=0)
    ctx.save(); ctx.translate(540, 1720); ctx.scale(1, 0.25); ctx.set_source_rgba(*rgb('#b8a1ff', 0.55)); ctx.arc(0, 0, 470, 0, 2 * math.pi); ctx.fill(); ctx.restore()

def lerp(a, b, k): return a + (b - a) * k

def draw(ctx, t, cue):
    mk = cue['marks']; room(ctx, t)
    P = [mk[f'p{i}'] for i in range(6)] + [mk['fin']]
    cur = -1
    for i in range(6):
        if t >= P[i]: cur = i
    if t >= P[6]: cur = 6
    beat = math.sin(t * 2 * math.pi * 100 / 60 / 2)
    # pares de objetos: pelotas, estrellas, globos (el siguiente entra mientras el anterior se va)
    for i in range(3):
        a, b = P[i], P[i + 1]
        if t < a or t > b + 1.0: continue
        out = 1 - ease((t - b + 0.1) / 0.9)
        tg = last_word(cue, f'g{i}') - 0.35; tc = last_word(cue, f'c{i}') - 0.1
        kb0 = 0.35 * ease((t - line(cue, f'g{i}')['start']) / 0.6)    # aparece mediana y CRECE en "¡grande!"
        kb = max(kb0, ease((t - tg) / 0.9)) * out; ks = pop((t - tc) / 0.5) * out
        if i == 0:
            rb = 270 * kb
            if rb > 2: striped_ball(ctx, 380, 1520 - rb, rb, t, '#ff6b6b', spin=0.3 * math.sin(t)); face(ctx, 380, 1520 - rb * 0.95, rb * 0.6, t, seed=1)
            if ks > 0.01: striped_ball(ctx, 850, 1520 - 60 * ks, 60 * ks, t, '#3a9bff', spin=0.3 * math.sin(t + 1)); face(ctx, 850, 1520 - 57 * ks, 36 * ks, t, seed=2)
        elif i == 1:
            rb = 250 * kb
            if rb > 2: shape(ctx, 'estrella', 380, 1080, rb, '#ffcc33', t, seed=3, rot=0.06 * math.sin(t * 1.5))
            if ks > 0.01: shape(ctx, 'estrella', 850, 1300, 62 * ks, '#ff8fd0', t, seed=4, rot=0.1 * math.sin(t * 2))
        else:
            rb = 215 * kb
            if rb > 2: balloon(ctx, 380, 980, rb, '#9b7bff', t, seed=1); face(ctx, 380, 990, rb * 0.62, t, seed=7)
            if ks > 0.01: balloon(ctx, 850, 1190, 55 * ks, '#ff9f43', t, seed=2); face(ctx, 850, 1193, 34 * ks, t, seed=8)
    # Lalo y Pompi: chiquitos en las esquinas; al centro desde el par 4
    k2 = ease((t - P[3] + 0.6) / 1.0) * (1 - ease((t - P[6]) / 1.2))
    lx, lr = lerp(905, 390, k2), lerp(105, 215, k2); by = lerp(1810, 1520, k2)
    px, pr = lerp(170, 830, k2), 92
    ev = []   # (inicio, radio destino, duración)
    for g, c in (('g4', 'c4'), ('g4b', 'c4b')):
        ev += [(line(cue, g)['start'], 320, 1.1), (line(cue, c)['start'], 75, 1.0), (line(cue, c)['end'] + 0.4, 215, 0.9)]
    q1, q2 = line(cue, 'q1'), line(cue, 'q2')
    ev += [(q1['words'][-1][1] - 0.2, 300, 0.9), (q2['start'], 80, 0.9), (P[6] - 0.2, 215, 0.9)]
    for ts, tgt, d in ev:
        if t > ts: lr = lr + (tgt - lr) * ease((t - ts) / d)
    lr = lerp(lr, 105, ease((t - P[6] - 0.3) / 1.2)) if t > P[6] + 0.3 else lr
    sq = beat * 0.6
    critter(ctx, 'lalo', lx, by - lr, lr, t, mouth=talking(cue, t, 'L'), seed=5, squash=sq, wave=1.0 if (t < P[0] or t > P[6] + 0.5 or lr > 270) else 0)
    critter(ctx, 'pompi', px, by - pr, pr, t, mouth=talking(cue, t, 'A'), seed=6, squash=-sq, wave=1.0 if (t < P[0] or t > P[6]) else 0)
    # palabra grande / chiquita
    Y = 650
    if cur < 0:
        h2 = line(cue, 'h2')
        if t >= h2['start']: word(ctx, 'GRANDE', W / 2 - 120, Y - 60, 150, '#ff5c5c', k=pop((t - h2['start']) / 0.5))
        if t >= h2['words'][-1][1]: word(ctx, 'chiquito', W / 2 + 230, Y + 70, 60, '#3a9bff', k=pop((t - h2['words'][-1][1]) / 0.5))
    elif cur <= 4:
        if cur < 3: tg, tc = last_word(cue, f'g{cur}'), last_word(cue, f'c{cur}'); small = 'chiquita' if cur < 2 else 'chiquito'
        elif cur == 3: tg, tc = last_word(cue, 'g3'), last_word(cue, 'c3'); small = 'chiquito'
        else:
            tg, tc, small = line(cue, 'g4')['start'], line(cue, 'c4')['start'], 'chiquito'
            if t >= line(cue, 'x4')['start']:
                tg, tc = line(cue, 'g4b')['start'], line(cue, 'c4b')['start']
                if t < tg - 0.1: word(ctx, '¡OTRA VEZ!', W / 2, Y, 140, '#ff9800', k=pop((t - line(cue, 'x4')['start']) / 0.5))
        if t >= tc - 0.1: word(ctx, small, W / 2, Y, 62, '#3a9bff', k=pop((t - tc + 0.1) / 0.5))
        elif t >= tg - 0.1: word(ctx, 'GRANDE', W / 2, Y, 210, '#ff5c5c', k=pop((t - tg + 0.1) / 0.6))
    elif cur == 5:
        tg = q1['words'][-1][1]; tc = q2['start']
        if t >= tc - 0.1: word(ctx, 'chiquito', W / 2, Y, 62, '#3a9bff', k=pop((t - tc + 0.1) / 0.5))
        elif t >= tg - 0.1: word(ctx, 'GRANDE', W / 2, Y, 210, '#ff5c5c', k=pop((t - tg + 0.1) / 0.6))
        else: word(ctx, '¿Y VOS?', W / 2, Y, 150, '#7b6cf6', k=pop((t - P[5]) / 0.5))
    else: word(ctx, '¡MUY BIEN!', W / 2, Y, 150, '#00b39b', k=pop((t - P[6] - 0.1) / 0.5))
