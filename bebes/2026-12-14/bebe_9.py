"""bebe-9 — Canción original "Mi cuerpito" (partes del cuerpo): Lalo muestra las manitos (¡plas!), los piecitos (¡tap!),
la pancita (¡pom!), la cabecita (¡sí!) y los bracitos (¡arriba!), y termina con un abrazo. Pompi lo acompaña."""
import math
from baby import *

NAME = 'bebe-9'
BPM = 90; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)
LYR = [  # (compás, voz, texto, palabra grande, color)
    (1, 'MC', 'Mis manitos hacen', 'MANITOS', '#ff5ca8'),
    (2, 'MC', '¡plas, plas, plas!', '¡PLAS!', '#ff5ca8'),
    (3, 'MC', 'Mis piecitos hacen', 'PIECITOS', '#2f7bff'),
    (4, 'MC', '¡tap, tap, tap!', '¡TAP!', '#2f7bff'),
    (5, 'L', 'Mi pancita hace', 'PANCITA', '#ff7a45'),
    (6, 'L', '¡pom, pom, pom!', '¡POM!', '#ff7a45'),
    (7, 'MC', 'Mi cabecita dice', 'CABECITA', '#7b6cf6'),
    (8, 'MC', '¡sí, sí, sí!', '¡SÍ!', '#7b6cf6'),
    (9, 'MC', 'Mis bracitos suben', 'BRACITOS', '#00a6c8'),
    (10, 'MC', '¡arriba, arriba!', '¡ARRIBA!', '#00a6c8'),
    (11, 'MC', '¡Y un abrazo grande!', '¡ABRAZO!', '#ff5ca8'),
    (12, 'A', '¡Te quiero mucho!', '¡TE QUIERO!', '#f2a900'),
    (13, 'L', '¡Chau, chau!', '¡CHAU!', '#ff5ca8'),
]

def words_with(cue, s):
    return [a for l in cue['lines'] for w, a, b in l['words'] if s in w.lower()]

def build(tl):
    import baby_audio as ba
    tl.L('h0', 'L', '¡Hola! ¿Jugamos?', at=0.2, block=False)
    for i, (k, v, txt, *_r) in enumerate(LYR):
        tl.L(f'l{i}', v, txt, at=k * BAR + 0.08, block=False); tl.marks[f'l{i}'] = round(k * BAR, 3)
    cue = dict(lines=tl.lines)
    for at in words_with(cue, 'plas'): tl.S(ba.sfx_claps(1, g=0.8), at)
    for at in words_with(cue, 'tap'): tl.S(ba.sfx_steps(1, g=0.8), at)
    for at in words_with(cue, 'pom'): tl.S(ba.sfx_drum(1, g=0.5), at)
    for j, at in enumerate([a for a in words_with(cue, 'sí') if a > 7 * BAR]): tl.S(ba.sfx_pop(650 + 100 * j, 0.6), at)
    tl.S(ba.sfx_slide_up(0.7), 10 * BAR + 0.1); tl.S(ba.sfx_twinkle('D', 0.8), 11 * BAR + 0.2)
    dur = 14 * BAR + 1.0
    mel = [(0, 1, 1), (0, 1, 1), (2, 1, 1), (4, 1, 1), (4, 1, 1), (4, 1, 1), (4, 1, 2),
           (3, 1, 1), (3, 1, 1), (1, 1, 1), (3, 1, 1), (2, 1, 1), (2, 1, 1), (2, 1, 2),
           (5, 1, 1), (4, 1, 1), (3, 1, 1), (2, 1, 1), (1, 1, 1), (2, 1, 1), (0, 1, 2)]
    return dur, [(0, ba.song_bed(dur, 'D', BPM, prog=(0, 4, 4, 0, 3, 0, 4, 0), lead='xylo', comp='uke', seed=221, melody=mel, gain_lead=0.55), 1.0)]

GY = 1400
LX, LY, LR = 450, 1135, 262      # Lalo (grande, al centro-izquierda)
PX, PY, PR = 905, GY + 95, 150   # Pompi
LALO = rgb('#7cc6fe')

def hit(ts, t, d=0.28):
    """0..1..0 alrededor de cada golpe (para aplaudir, pisar, palmear)"""
    v = 0
    for a in ts:
        x = (t - (a - d)) / (2 * d)
        if 0 <= x <= 1: v = max(v, math.sin(math.pi * x))
    return v

def draw(ctx, t, cue):
    mk = cue['marks']; M = [mk[f'l{i}'] for i in range(len(LYR))]
    background(ctx, t, '#ffe9f3', '#e3f4ff', dots=['#ffffff', '#ffd6ec'], seed=3)
    ground(ctx, GY, '#a6e38f', t, wave=10)
    ctx.save(); ctx.translate(LX, GY + 150); ctx.scale(1, 0.22); ctx.set_source_rgba(*rgb('#ffd166', 0.55)); ctx.arc(0, 0, 420, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    for i in range(7):
        x = 80 + i * 155; y = 1790 + 50 * (i % 2)
        ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#b8a1ff'][i % 3]))
        for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + 16 * math.cos(a), y + 16 * math.sin(a), 12, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 9, 0, 2 * math.pi); ctx.fill()
    idx = -1
    for i in range(len(LYR)):
        if t >= M[i]: idx = i
    beat = math.sin((t / BEAT) % 1 * 2 * math.pi)
    mL, mA = talking(cue, t, 'L'), talking(cue, t, 'A')
    PL, TP, PO = words_with(cue, 'plas'), words_with(cue, 'tap'), words_with(cue, 'pom')
    SI = [a for a in words_with(cue, 'sí') if a > M[7] - 0.1]
    # ---------- poses (pesos que se cruzan suave)
    clap = win(t, M[0] + 0.3, M[2] - 0.4, 0.6, 0.6)
    belly = win(t, M[4] + 0.3, M[6] - 0.4, 0.6, 0.6)
    up = win(t, M[8] + 0.3, M[10] - 0.4, 0.7, 0.6)
    hug = win(t, M[10], M[12] - 0.2, 0.7, 0.7)
    nod = hit(SI, t, 0.3) if t > M[7] else 0
    ly = LY - 50 * hit(PL, t, 0.2) * 0 - 18 * nod
    tilt = 0.0
    # piecitos (atrás del cuerpo): se levantan alternados en cada "tap"
    for j, sx in enumerate((-1, 1)):
        lift = 0
        for k, a in enumerate(TP):
            if k % 2 == j: lift = max(lift, hit([a], t, 0.25))
        fx, fy = LX + sx * LR * 0.42, LY + LR * 0.92 - 60 * lift
        ctx.save(); ctx.translate(fx, fy); ctx.scale(1.25, 0.8); ball(ctx, 0, 0, LR * 0.26, LALO); ctx.restore()
        ctx.set_source_rgba(*rgb('#ffc2d1')); ctx.save(); ctx.translate(fx, fy + LR * 0.04); ctx.scale(1.3, 0.75); ctx.arc(0, 0, LR * 0.12, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    if idx in (2, 3): glow_ring(ctx, LX, LY + LR * 0.9, LR * 0.7, t)
    critter(ctx, 'lalo', LX, ly, LR, t, mouth=mL, seed=5, squash=-0.8 * nod if nod > 0 else beat * 0.5, floor=False,
            tilt=0.0, wave=0)
    # bracitos y manitos
    for sx in (-1, 1):
        sh = (LX + sx * LR * 0.82, ly + LR * 0.15)
        rest = (LX + sx * LR * 1.25, ly + LR * 0.45 + 10 * math.sin(t * 2 + sx))
        op = 0.55 + 0.45 * (1 - hit(PL, t, 0.22))
        cl = (LX + sx * LR * 0.55 * op, ly + LR * 0.62)
        be = (LX + sx * LR * 0.3, ly + LR * 0.72 - 30 * hit(PO, t, 0.2))
        upp = (LX + sx * LR * (1.0 + 0.1 * math.sin(t * 4 + sx)), ly - LR * 1.05)
        hg = (LX - sx * LR * 0.35, ly + LR * 0.6)
        hx, hy = rest
        for w, p in ((clap, cl), (belly, be), (up, upp), (hug, hg)):
            hx += (p[0] - hx) * w; hy += (p[1] - hy) * w
        limb(ctx, sh[0], sh[1], hx, hy, LR * 0.25, LALO, end=LR * 0.2)
    if idx in (0, 1): glow_ring(ctx, LX, ly + LR * 0.62, LR * 0.75, t)
    if idx in (4, 5): glow_ring(ctx, LX, ly + LR * 0.68, LR * 0.5, t)
    if idx in (6, 7): glow_ring(ctx, LX, ly - LR * 0.25, LR * 0.95, t)
    # Pompi acompaña bailando
    critter(ctx, 'pompi', PX, PY - 40 * max(0, beat) * (1 if idx >= 0 else 0), PR, t, mouth=mA, seed=1, squash=-beat * 0.6,
            wave=1.0 if (idx in (8, 9) or idx >= 11 or t < M[0] - 0.4) else 0)
    # corazones grandes en el abrazo
    if idx >= 10:
        for j in range(5):
            ph = ((t - M[10]) * 0.42 + j / 5) % 1
            heart(ctx, 600 + 330 * math.sin(j * 2.3 + t * 0.4), 900 - 330 * ph, 66, a=ease((t - M[10]) / 0.8) * math.sin(math.pi * ph))
    # palabra grande
    Y = 430
    if idx < 0: word(ctx, '¡HOLA!', W / 2, Y, 170, '#3a9bff', k=pop((t - 0.2) / 0.6)); return
    w, c = LYR[idx][3], LYR[idx][4]
    tp = M[idx]
    for key, arr in (('¡PLAS!', PL), ('¡TAP!', TP), ('¡POM!', PO), ('¡SÍ!', SI)):
        if w == key and arr: tp = min([a for a in arr if a >= M[idx] - 0.1] or [M[idx]])
    if t >= tp: word(ctx, w, W / 2, Y, 150 if len(w) > 8 else 170, c, k=pop((t - tp) / 0.5))
