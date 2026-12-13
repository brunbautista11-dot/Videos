"""bebe-3 — Las frutas y sus colores (estímulo): manzana roja, banana amarilla, naranja, uvas violetas, pera verde."""
import math
from baby import *

NAME = 'bebe-3'
FR = [  # tipo, nombre dicho, palabra, color dicho, PALABRA COLOR, color
    ('manzana', '¡Una manzana!', 'MANZANA', '¡Roja!', 'ROJA', '#ff3b4f'),
    ('banana', '¡Una banana!', 'BANANA', '¡Amarilla!', 'AMARILLA', '#f2b600'),
    ('naranja', '¡Una naranja!', 'NARANJA', '¡Naranja!', 'NARANJA', '#ff8a00'),
    ('uva', '¡Las uvas!', 'UVAS', '¡Violeta!', 'VIOLETA', '#8f4de0'),
    ('pera', '¡Una pera!', 'PERA', '¡Verde!', 'VERDE', '#5bb318'),
]
SLOT = [(330, 1395), (540, 1370), (750, 1395), (430, 1300), (650, 1300)]

def build(tl):
    import baby_audio as ba
    tl.S(ba.sfx_twinkle('C'), 0.05, 0.8)
    tl.L('h1', 'A', '¡Mmm, frutas!', gap=0.3)
    tl.L('h2', 'M', '¿De qué color son?', gap=0.3)
    for i, (k, nom, _, colr, *_r) in enumerate(FR):
        tl.W(0.5); tl.M(f'f{i}'); tl.S(ba.sfx_pop(560 + 50 * i), tl.t + 0.15)
        tl.L(f'n{i}', 'M', nom, gap=0.7)
        tl.L(f'q{i}', 'M', '¿De qué color es?', gap=0.35)
        tl.M(f'c{i}', gap=0.9); tl.S(ba.sfx_twinkle('G' if i % 2 else 'C', 0.8), tl.t + 0.9)
        tl.L(f'c{i}', 'MC', colr, gap=0.9)
        tl.W(0.4); tl.M(f'b{i}'); tl.S(ba.sfx_slide_up(0.6), tl.t + 0.3)
        tl.W(0.9)
    tl.W(0.3); tl.M('fin')
    tl.L('o1', 'M', '¡Qué rica la fruta!', gap=0.3)
    tl.L('o2', 'A', '¡Ñam, ñam! ¡Chau!', gap=0.35)
    dur = tl.t + 1.8
    return dur, [(0, ba.song_bed(dur, 'C', 98, prog=(0, 3, 4, 0), lead='xylo', comp='arp', seed=83,
                                 melody=[(0, 1, 1), (0, 1, 1), (4, 1, 1), (4, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 2),
                                         (3, 1, 1), (2, 1, 1), (1, 1, 1), (2, 1, 1), (0, 1, 2), (None, 1, 2)]), 1.0)]

def basket(ctx, x, y, front=False):
    """canasta: parte de atrás (front=False) o de adelante (front=True)"""
    if not front:
        ctx.set_source_rgba(*rgb('#b7773f')); ctx.set_line_width(22); ctx.arc(x, y - 30, 330, math.pi * 1.08, math.pi * 1.92); ctx.stroke()
        ctx.set_source_rgba(*rgb('#8f5a2b')); ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.25); ctx.arc(0, 0, 340, 0, 2 * math.pi); ctx.fill(); ctx.restore()
        return
    shadow(ctx, x, y + 250, 330, 0.16)
    ctx.move_to(x - 340, y); ctx.line_to(x + 340, y); ctx.curve_to(x + 320, y + 200, x + 260, y + 250, x + 200, y + 250)
    ctx.line_to(x - 200, y + 250); ctx.curve_to(x - 260, y + 250, x - 320, y + 200, x - 340, y); ctx.close_path()
    g = cairo.LinearGradient(0, y, 0, y + 250); g.add_color_stop_rgba(0, *rgb('#e0a35c')); g.add_color_stop_rgba(1, *rgb('#b97a3c')); ctx.set_source(g); ctx.fill()
    ctx.set_source_rgba(*rgb('#a8692f', 0.6)); ctx.set_line_width(6)
    for k in range(1, 4): ctx.move_to(x - 330 + k * 10, y + k * 60); ctx.line_to(x + 330 - k * 10, y + k * 60); ctx.stroke()
    for k in range(-5, 6): ctx.move_to(x + k * 60, y); ctx.line_to(x + k * 45, y + 245); ctx.stroke()
    ctx.set_source_rgba(*rgb('#f0b46a')); rrect(ctx, x - 355, y - 18, 710, 36, 18); ctx.fill()

def fruit_pos(t, mk, i):
    """dónde está la fruta i en el segundo t: arriba al centro, después baja a la canasta"""
    a = t - mk[f'f{i}']; k = pop(a / 0.8); m = ease((t - mk[f'b{i}']) / 1.0)
    x0, y0, r0 = W / 2, 1000, 210
    x1, y1 = SLOT[i]; r1 = 115
    arc = -260 * math.sin(math.pi * m)
    return x0 + (x1 - x0) * m, y0 + (y1 - y0) * m + arc, (r0 + (r1 - r0) * m) * k

def draw(ctx, t, cue):
    mk = cue['marks']; mA = talking(cue, t, 'A'); mC = talking(cue, t, 'MC')
    background(ctx, t, '#ffe7c2', '#fff8ec', dots=['#ffffff', '#ffd6a0'])
    sun(ctx, 170, 250, 80, t)
    # mesa
    ctx.set_source_rgba(*rgb('#ffb3c6')); ctx.rectangle(0, 1560, W, H); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.55)
    for x in range(0, W, 90):
        for y in range(1560, H, 90):
            if ((x + y) // 90) % 2 == 0: ctx.rectangle(x, y, 90, 90); ctx.fill()
    basket(ctx, W / 2, 1450)
    n = len(FR); i = -1
    for j in range(n):
        if t >= mk[f'f{j}']: i = j
    # frutas ya en la canasta (las de atrás primero)
    order = [3, 4, 0, 1, 2]
    for j in order:
        if j < i or (j == i and t >= mk[f'b{j}']):
            x, y, r = fruit_pos(t, mk, j)
            if j == i and t < mk[f'b{j}'] + 0.75: continue
            fruit(ctx, FR[j][0], x, y, r, t, seed=j, mouth=talking(cue, t, 'MC') if j == i else 0)
    basket(ctx, W / 2, 1450, front=True)
    if i >= 0: critter(ctx, 'pompi', 140, 1700, 100, t, mouth=mA, wave=1.0 if t >= mk['fin'] else 0.0, seed=2)
    critter(ctx, 'lalo', 945, 1710, 95, t, seed=5, mouth=0)
    if i < 0:
        critter(ctx, 'pompi', W / 2, 960, 200, t, mouth=mA, wave=1.0, floor=False)
        word(ctx, '¡FRUTAS!', W / 2, 520, 160, '#ff6b3d', k=pop((t - 0.4) / 0.7))
        return
    if t >= mk['fin']:
        word(ctx, '¡ÑAM ÑAM!', W / 2, 640, 150, '#ff5ca8', k=pop((t - mk['fin']) / 0.6))
        return
    k, nom, pal, colr, PAL, col = FR[i]
    x, y, r = fruit_pos(t, mk, i)
    if t < mk[f'b{i}'] + 0.75: fruit(ctx, k, x, y, r, t, mouth=mC, seed=i)
    out = 1 - ease((t - mk[f'b{i}']) / 0.5)
    word(ctx, pal, W / 2, 380, 125, '#6b4b3a', k=pop((t - mk[f'f{i}'] - 0.5) / 0.6) * out)
    if t >= mk[f'c{i}']:
        word(ctx, PAL, W / 2, 545, 150, col, k=pop((t - mk[f'c{i}']) / 0.5) * out)
