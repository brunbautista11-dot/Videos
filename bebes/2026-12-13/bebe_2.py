"""bebe-2 — Canción original "Burbujas, burbujas" (suben, bailan y hacen ¡pop!)."""
import math
from baby import *

NAME = 'bebe-2'
BPM = 88; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)
LYR = [  # (compás, voz, texto, palabra grande)
    (1, 'MC', 'Burbujas, burbujas,', 'BURBUJAS'),
    (2, 'MC', 'suben, suben, ¡pop!', '¡POP!'),
    (3, 'MC', 'Una burbuja grande...', 'GRANDE'),
    (4, 'MC', '¡hace pop, pop, pop!', '¡POP!'),
    (5, 'MC', 'Burbujas, burbujas,', 'BURBUJAS'),
    (6, 'MC', 'bailan con el sol.', 'SOL'),
    (7, 'MC', 'Una burbuja chiquita...', 'CHIQUITA'),
    (8, 'MC', '¡hace pop, pop, pop!', '¡POP!'),
    (9, 'MC', 'Burbujas de colores,', 'COLORES'),
    (10, 'MC', 'rosa y azul, ¡pop!', '¡POP!'),
    (11, 'MC', 'Burbujas, burbujas,', 'BURBUJAS'),
    (12, 'MC', '¡chau, burbujitas, pop!', '¡CHAU!'),
]

def pops(cue):
    """momentos en que se dice "pop" (para hacer estallar burbujas y poner el sonidito)"""
    out = []
    for l in cue['lines']:
        for w, a, b in l['words']:
            if 'pop' in w.lower(): out.append(a)
    return out

def build(tl):
    import baby_audio as ba
    tl.L('h0', 'A', '¡Mirá, burbujas!', at=0.3, block=False)
    for i, (k, v, txt, _) in enumerate(LYR):
        tl.L(f'l{i}', v, txt, at=k * BAR + 0.08, block=False); tl.marks[f'l{i}'] = round(k * BAR, 3)
    tl.L('o', 'A', '¡Chau, chau!', at=13 * BAR + 0.1, block=False); tl.marks['o'] = round(13 * BAR, 3)
    for at in pops(dict(lines=tl.lines)): tl.S(ba.sfx_pop(700, 0.9), at + 0.05)
    tl.S(ba.sfx_twinkle('F'), 0.05, 0.8)
    dur = 14 * BAR + 0.6
    mel = [(4, 1, 1), (2, 1, 1), (4, 1, 1), (2, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 2),
           (3, 1, 1), (1, 1, 1), (3, 1, 1), (1, 1, 1), (2, 1, 1), (1, 1, 1), (0, 1, 2)]
    return dur, [(0, ba.song_bed(dur, 'F', BPM, prog=(0, 4, 0, 4, 3, 0, 4, 0), lead='bell', comp='uke', seed=72, melody=mel, gain_lead=0.55), 1.0)]

COLS = ['#ff9ad5', '#9be7ff', '#c7ff9a', '#ffe08a', '#c8b6ff']
WAND = (705, 1165)

def free_bubbles(ctx, t, t_end):
    """burbujas que salen de la varita, suben despacito y se desvanecen arriba"""
    for i in range(60):
        b = 0.9 + i * 0.62
        if b > t or b > t_end: continue
        a = t - b; r = 34 + 38 * ((i * 0.618) % 1)
        x = WAND[0] + 40 * math.sin(i * 1.7) + 230 * ((i * 0.37) % 1 - 0.55) * min(1, a / 2.5) + 30 * math.sin(a * 1.3 + i)
        y = WAND[1] - 115 * a
        if y < 180: continue
        k = ease(a / 0.5) * (1 - ease((380 - y) / 200))
        if k > 0.02: bubble(ctx, x, y, r * (0.6 + 0.4 * ease(a / 0.5)), t, seed=i, a=k)

def burst(ctx, x, y, r, tp, t, color='#ffffff'):
    """estallido suave: aro que se agranda y se desvanece + 6 gotitas (sin destello)"""
    a = t - tp
    if a < 0 or a > 0.7: return
    k = ease(a / 0.7)
    ctx.set_source_rgba(*rgb(color, 0.55 * (1 - k))); ctx.set_line_width(8); ctx.arc(x, y, r * (1 + 0.35 * k), 0, 2 * math.pi); ctx.stroke()
    for j in range(6):
        an = j * math.pi / 3 + 0.3
        ctx.set_source_rgba(*rgb(COLS[j % 5], 0.8 * (1 - k))); ctx.arc(x + math.cos(an) * r * (0.9 + 0.6 * k), y + math.sin(an) * r * (0.9 + 0.6 * k), 12 * (1 - 0.5 * k), 0, 2 * math.pi); ctx.fill()

def special(ctx, t, t0, t1, tp, rmax, x1, y1, colorful=False):
    """burbuja protagonista: se infla en la varita entre t0 y t1, sube a (x1, y1) y estalla en tp"""
    if t < t0: return
    if t >= tp: burst(ctx, x1, y1, rmax, tp, t); return
    g = ease((t - t0) / (t1 - t0)); m = ease((t - t1) / 1.2)
    x = WAND[0] + (x1 - WAND[0]) * m + 15 * math.sin(t * 1.5); y = WAND[1] - rmax * 0.4 * g + (y1 - WAND[1] + rmax * 0.4) * m
    r = 40 + (rmax - 40) * g
    bubble(ctx, x, y, r, t, seed=7)
    if colorful:
        for j in range(3):
            ctx.set_source_rgba(*rgb(COLS[j], 0.22)); ctx.arc(x + r * 0.3 * math.cos(t + j * 2.1), y + r * 0.3 * math.sin(t + j * 2.1), r * 0.55, 0, 2 * math.pi); ctx.fill()

def draw(ctx, t, cue):
    mk = cue['marks']; P = pops(cue)
    background(ctx, t, '#bfe3ff', '#ffe6f3', dots=['#ffffff', '#ffd6ec'])
    sun(ctx, 175, 270, 90 * (1 + 0.05 * math.sin(t * 4)) if mk['l5'] <= t < mk['l6'] else 90, t)
    cloud(ctx, 760 + 25 * math.sin(t * .2), 250, 0.8)
    ground(ctx, 1560, '#9fe08a', t, wave=14)
    for i in range(7):
        x = 80 + i * 160; y = 1730 + 35 * (i % 2)
        ctx.set_source_rgba(*rgb(COLS[i % 5]))
        for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + 15 * math.cos(a), y + 15 * math.sin(a), 11, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 8, 0, 2 * math.pi); ctx.fill()
    idx = -1
    for i in range(len(LYR)):
        if t >= mk[f'l{i}']: idx = i
    if t >= mk['o']: idx = len(LYR)
    mC = talking(cue, t, 'MC'); mA = talking(cue, t, 'A'); beat = math.sin((t / BEAT) % 1 * 2 * math.pi)
    # burbujas comunes (se apagan al final)
    free_bubbles(ctx, t, mk['o'] - 1.5)
    # protagonistas: grande (compases 3-4), chiquita (7-8), de colores (9-10)
    special(ctx, t, mk['l2'], mk['l2'] + BAR * 0.8, P[1], 230, 540, 560)
    special(ctx, t, mk['l6'], mk['l6'] + BAR * 0.6, P[4], 100, 560, 620)
    special(ctx, t, mk['l8'], mk['l8'] + BAR * 0.8, P[7], 170, 540, 600, colorful=True)
    # cada "pop" también revienta una burbuja común (visual suave)
    for j, tp in enumerate(P):
        if j in (1, 4, 7): continue
        burst(ctx, 300 + 480 * ((j * 0.37) % 1), 520 + 120 * (j % 2), 60, tp, t, COLS[j % 5])
    # Lalo mira desde la derecha; Pompi sopla con la varita
    critter(ctx, 'lalo', 900, 1590, 115, t, seed=5, wave=1.0 if idx == len(LYR) else 0, squash=beat)
    px, py, pr = 400, 1440, 215
    critter(ctx, 'pompi', px, py, pr, t, mouth=max(mC, mA), wave=1.0 if idx == len(LYR) else 0, squash=beat)
    ctx.set_source_rgba(*rgb('#ff7fb6')); ctx.set_line_width(14); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(px + pr * 0.85, py + pr * 0.2); ctx.line_to(WAND[0] - 40, WAND[1] + 50); ctx.stroke()
    ctx.set_line_width(12); ctx.arc(*WAND, 52, 0, 2 * math.pi); ctx.stroke()
    # palabra grande
    if idx < 0:
        word(ctx, '¡BURBUJAS!', W / 2, 760, 150, '#ff5ca8', k=pop((t - 0.4) / 0.7))
    elif idx < len(LYR):
        w = LYR[idx][3]
        if w == '¡POP!':   # aparece justo con el primer "pop" del compás
            tp = next((p for p in P if p >= mk[f'l{idx}']), mk[f'l{idx}'])
            kk = pop((t - tp) / 0.4) if t >= tp else 0
        else: kk = pop((t - mk[f'l{idx}']) / 0.5)
        word(ctx, w, W / 2, 900 if w != 'SOL' else 860, 150, {'¡POP!': '#ff5ca8', 'GRANDE': '#7b6cf6', 'CHIQUITA': '#00a6c8', 'COLORES': '#ff8c42', 'SOL': '#ffa000', '¡CHAU!': '#ff5ca8'}.get(w, '#4d96ff'), k=kk)
    else:
        word(ctx, '¡CHAU!', W / 2, 760, 160, '#ff5ca8', k=pop((t - mk['o']) / 0.5))
