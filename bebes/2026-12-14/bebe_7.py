"""bebe-7 — Canción original "Mi globito": Lalo infla su globo (¡fu, fu, fu!), crece grande y redondo, sube,
Pompi trae globos rojo, azul y amarillo, todos bailan despacito. Nada se escapa ni se rompe (nada que dé pena o susto)."""
import math
from baby import *

NAME = 'bebe-7'
BPM = 88; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)
LYR = [  # (compás, voz, texto, palabra grande, color)
    (1, 'MC', 'Inflo mi globito,', 'GLOBITO', '#ff5ca8'),
    (2, 'MC', '¡fu, fu, fu!', '¡FU, FU!', '#7b6cf6'),
    (3, 'L', 'Grande, más grande,', 'GRANDE', '#ff5ca8'),
    (4, 'L', '¡redondo así!', 'REDONDO', '#ff5ca8'),
    (5, 'MC', 'Sube el globito,', '¡SUBE!', '#2f7bff'),
    (6, 'MC', '¡arriba, arriba!', '¡ARRIBA!', '#2f7bff'),
    (7, 'A', 'Rojo, azul, amarillo,', None, None),
    (8, 'A', '¡cuántos globitos!', '¡CUÁNTOS!', '#00a6c8'),
    (9, 'MC', 'Bailan los globos,', '¡BAILAN!', '#ff7a45'),
    (10, 'MC', 'de acá para allá.', '¡ACÁ Y ALLÁ!', '#ff7a45'),
    (11, 'L', '¡Me gusta mi globo!', '¡MI GLOBO!', '#ff5ca8'),
    (12, 'A', '¡Y a mí también!', '¡A MÍ TAMBIÉN!', '#f2a900'),
    (13, 'L', '¡Chau, chau!', '¡CHAU!', '#ff5ca8'),
]
COL = {'rojo': '#ff5a5a', 'azul': '#4d9dff', 'amarillo': '#ffd23f'}

def words_with(cue, s):
    return [a for l in cue['lines'] for w, a, b in l['words'] if s in w.lower()]

def build(tl):
    import baby_audio as ba
    tl.L('h0', 'A', '¡Un globito!', at=0.2, block=False)
    for i, (k, v, txt, *_r) in enumerate(LYR):
        tl.L(f'l{i}', v, txt, at=k * BAR + 0.08, block=False); tl.marks[f'l{i}'] = round(k * BAR, 3)
    cue = dict(lines=tl.lines)
    for at in words_with(cue, 'fu'): tl.S(ba.sfx_inflate(0.6, 0.8), at)
    tl.S(ba.sfx_grow(True, 0.7), 3 * BAR + 0.1); tl.S(ba.sfx_slide_up(0.6), 5 * BAR + 0.2)
    for j, c in enumerate(('rojo', 'azul', 'amarillo')):
        for at in words_with(cue, c)[:1]: tl.S(ba.sfx_pop(600 + 150 * j, 0.6), at)
    tl.S(ba.sfx_twinkle('E'), 8 * BAR + 0.2, 0.7); tl.S(ba.sfx_twinkle('A'), 13 * BAR + 0.1, 0.7)
    dur = 14 * BAR + 1.0
    mel = [(0, 1, 1), (2, 1, 1), (4, 1, 2), (4, 1, 1), (5, 1, 1), (4, 1, 2),
           (3, 1, 1), (3, 1, 1), (2, 1, 1), (2, 1, 1), (1, 1, 1), (1, 1, 1), (0, 1, 2)]
    return dur, [(0, ba.song_bed(dur, 'E', BPM, prog=(0, 4, 3, 4), lead='xylo', comp='uke', seed=201, melody=mel, gain_lead=0.55), 1.0)]

GY = 1480
LX, LY, LR = 360, GY - 170, 175     # Lalo
PX, PY, PR = 820, GY - 150, 150     # Pompi

def draw(ctx, t, cue):
    mk = cue['marks']; M = [mk[f'l{i}'] for i in range(len(LYR))]
    background(ctx, t, '#bfe6ff', '#ffeaf3', dots=['#ffffff', '#ffd6ec'], seed=6)
    cloud(ctx, 180 + 18 * math.sin(t * 0.25), 250, 0.85); cloud(ctx, 900 - 15 * math.sin(t * 0.2), 330, 0.7)
    ground(ctx, GY, '#9fe08a', t, wave=12)
    for i in range(7):
        x = 80 + i * 155; y = 1780 + 50 * (i % 2)
        ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#b8a1ff'][i % 3]))
        for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + 16 * math.cos(a), y + 16 * math.sin(a), 12, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 9, 0, 2 * math.pi); ctx.fill()
    idx = -1
    for i in range(len(LYR)):
        if t >= M[i]: idx = i
    beat = math.sin((t / BEAT) % 1 * 2 * math.pi)
    mL, mA = talking(cue, t, 'L'), talking(cue, t, 'A')
    dance = ease((t - M[8]) / 0.8) * (1 - ease((t - M[10]) / 0.8))
    sway = dance * math.sin(2 * math.pi * (t - M[8]) / (2 * BEAT))
    # tamaño del globo de Lalo: crece en cada "fu" y en "grande, más grande"
    FU = words_with(cue, 'fu'); GR = words_with(cue, 'grande')
    r = 60
    for a in FU: r += 22 * ease((t - a) / 0.5)
    for a in GR: r += 22 * ease((t - a) / 0.6)
    r += 10 * ease((t - M[3]) / 0.8)
    up = ease((t - M[4]) / 1.4) * 1.0 + 0.4 * ease((t - M[5]) / 1.2)
    up *= 1 - 0.55 * ease((t - M[7]) / 1.2)
    hop = 70 * abs(math.sin(math.pi * (t - M[5]) / BEAT)) * win(t, M[5], M[6] - 0.5, 0.3, 0.4)
    # corazoncitos grandes al final
    if idx >= 10:
        for j in range(5):
            ph = ((t - M[10]) * 0.4 + j / 5) % 1
            heart(ctx, 540 + 360 * math.sin(j * 1.9 + t * 0.4), 1250 - 380 * ph, 64, a=ease((t - M[10]) / 0.8) * math.sin(math.pi * ph))
    # Lalo
    ly = LY - hop
    hand = (LX + LR * 0.85 + 30 * sway, ly - LR * 0.05)
    bx = 400 + 30 * math.sin(t * 0.7) + 50 * sway
    by = 930 - 170 * up - 40 * dance * abs(math.sin(math.pi * (t - M[8]) / (2 * BEAT)))
    if t < M[0] - 0.3: r = 60 * pop((t - 0.2) / 0.5)
    # hilo del globo de Lalo
    ctx.set_source_rgba(1, 1, 1, 0.95); ctx.set_line_width(5)
    ctx.move_to(hand[0], hand[1]); ctx.curve_to(hand[0] + 20, hand[1] - 120, bx - 30, by + r * 1.6, bx, by + r * 1.12); ctx.stroke()
    if r > 2: balloon_body(ctx, bx, by, r, '#ff8fd0', t)
    if r > 80: face(ctx, bx, by - r * 0.05, r * 0.55, t, mouth=0, seed=8)
    critter(ctx, 'lalo', LX + 30 * sway, ly, LR, t, mouth=mL, seed=5, squash=beat * 0.6 * dance if dance > 0.05 else None,
            wave=1.0 if idx >= 12 or t < M[0] - 0.5 else 0, tilt=0.08 * sway if dance > 0.05 else None)
    ball(ctx, hand[0], hand[1], 34, '#7cc6fe')   # manito que sostiene el hilo
    # globitos de Pompi: aparecen (crecen en su lugar) en "rojo", "azul", "amarillo"
    PB = [(750, 870, 'rojo'), (910, 740, 'azul'), (1050, 890, 'amarillo')]
    phand = (PX - PR * 0.9 - 20 * sway, PY + PR * 0.15)
    for j, (x0, y0, c) in enumerate(PB):
        ts = (words_with(cue, c) or [M[6]])[0]
        k = pop((t - ts) / 0.6)
        if k <= 0.01: continue
        x = x0 - 60 + 40 * sway * (1 if j % 2 else -1) + 15 * math.sin(t * 0.8 + j); y = y0 + 12 * math.sin(t * 1.1 + j * 2) - 30 * dance * abs(math.sin(math.pi * (t - M[8]) / (2 * BEAT) + j))
        x = min(x, W - 95 * k - 25)
        ctx.set_source_rgba(1, 1, 1, 0.9 * min(1, k)); ctx.set_line_width(4)
        ctx.move_to(phand[0], phand[1]); ctx.curve_to(phand[0], phand[1] - 150, x, y + 260, x, y + 110 * k * 1.12); ctx.stroke()
        balloon_body(ctx, x, y, 95 * k, COL[c], t + j)
    critter(ctx, 'pompi', PX - 20 * sway, PY, PR, t, mouth=mA, seed=1, squash=-beat * 0.6 * dance if dance > 0.05 else None,
            wave=1.0 if idx in (11, 12) else 0, tilt=-0.08 * sway if dance > 0.05 else None)
    # palabra grande
    Y = 400
    if idx < 0: word(ctx, '¡GLOBITO!', W / 2, Y, 160, '#ff5ca8', k=pop((t - 0.2) / 0.6)); return
    w, c = LYR[idx][3], LYR[idx][4]
    if w is None:   # colores: cada palabra con el color de su globo
        last = None
        for cc in COL:
            ws = words_with(cue, cc)
            if ws and ws[0] <= t: last = (cc, ws[0])
        if last: word(ctx, last[0].upper(), W / 2, Y, 170, COL[last[0]] if last[0] != 'amarillo' else '#f2a900', k=pop((t - last[1]) / 0.45))
        return
    tp = M[idx]
    if w == '¡FU, FU!': tp = FU[0]
    if t >= tp: word(ctx, w, W / 2, Y, 150 if len(w) > 8 else 170, c, k=pop((t - tp) / 0.5))

def balloon_body(ctx, x, y, r, color, t):
    c = rgb(color)
    ctx.save(); ctx.translate(x, y); ctx.scale(0.9, 1.05); ball(ctx, 0, 0, r, c)
    ctx.set_source_rgba(1, 1, 1, 0.45); ctx.save(); ctx.translate(-r * 0.4, -r * 0.45); ctx.rotate(-0.6); ctx.scale(1, 0.55); ctx.arc(0, 0, r * 0.2, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.restore()
    ctx.set_source_rgba(*darker(c, 0.15)); ctx.move_to(x - r * 0.12, y + r * 1.15); ctx.line_to(x + r * 0.12, y + r * 1.15); ctx.line_to(x, y + r * 1.03); ctx.close_path(); ctx.fill()
