"""bebe-5 — Canción original "Buenos días": sale el sol, Lalo se despierta, se estira, se lava la carita,
Pompi toma su lechita, se dan un abrazo y ¡a jugar! (rutina de la mañana)."""
import math
from baby import *

NAME = 'bebe-5'
BPM = 90; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)
LYR = [
    (1, 'MC', 'Sale el solcito,', 'SOL', '#ff9800'),
    (2, 'MC', '¡buenos días!', '¡BUEN DÍA!', '#ff9800'),
    (3, 'L', 'Abro los ojitos,', 'OJITOS', '#3a9bff'),
    (4, 'L', '¡y me estiro así!', '¡ARRIBA!', '#3a9bff'),
    (5, 'MC', 'Me lavo la carita,', 'CARITA', '#00a6c8'),
    (6, 'MC', '¡chiqui, chiqui, chas!', '¡CHAS!', '#00a6c8'),
    (7, 'A', 'Tomo mi lechita,', 'LECHITA', '#f2a900'),
    (8, 'A', '¡ñam, ñam, ñam!', '¡ÑAM!', '#ff7a45'),
    (9, 'MC', 'Un abrazo grande', 'ABRAZO', '#ff5ca8'),
    (10, 'MC', 'para mi amigo.', 'AMIGO', '#ff5ca8'),
    (11, 'MC', '¡Buenos días, día!', '¡BUEN DÍA!', '#ff9800'),
    (12, 'MC', '¡A jugar, a jugar!', '¡A JUGAR!', '#00b39b'),
    (13, 'L', '¡Buen día!', '¡BUEN DÍA!', '#ff9800'),
    (14, 'A', '¡Chau, chau!', '¡CHAU!', '#ff5ca8'),
]

def words_with(cue, s):
    return [a for l in cue['lines'] for w, a, b in l['words'] if s in w.lower()]

def build(tl):
    import baby_audio as ba
    tl.L('h0', 'A', '¡Lalo! ¡Arriba!', at=0.2, block=False)
    for i, (k, v, txt, *_r) in enumerate(LYR):
        tl.L(f'l{i}', v, txt, at=k * BAR + 0.08, block=False); tl.marks[f'l{i}'] = round(k * BAR, 3)
    cue = dict(lines=tl.lines)
    tl.S(ba.sfx_slide_up(0.6), 1 * BAR); tl.S(ba.sfx_twinkle('D', 0.8), 2 * BAR + 0.2)
    tl.S(ba.sfx_grow(True, 0.8), 4 * BAR + 0.1)
    for at in words_with(cue, 'chas'): tl.S(ba.sfx_splash(0.6), at)
    for at in words_with(cue, 'chiqui'): tl.S(ba.sfx_bubbles(2, 0.5), at)
    for j, at in enumerate(words_with(cue, 'ñam')): tl.S(ba.sfx_pop(700 + 120 * j, 0.7), at + 0.05)
    tl.S(ba.sfx_twinkle('A', 0.8), 9 * BAR + 0.3)
    for j in range(4): tl.S(ba.sfx_boing(0.6), 12 * BAR + 0.2 + j * 2 * BEAT)
    dur = 15 * BAR + 1.2
    mel = [(0, 1, 1), (2, 1, 1), (4, 1, 1), (4, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 2),
           (3, 1, 1), (3, 1, 1), (2, 1, 1), (2, 1, 1), (1, 1, 1), (2, 1, 1), (0, 1, 2)]
    return dur, [(0, ba.song_bed(dur, 'D', BPM, prog=(0, 3, 4, 0), lead='xylo', comp='uke', seed=181, melody=mel, gain_lead=0.55), 1.0)]

BX, BY, BW = 300, 1420, 520     # cama
FLOOR = 1560

def room(ctx, t, ksun):
    background(ctx, t, '#fff1d6', '#ffe3ec', dots=['#ffffff', '#ffe9a8'], seed=9)
    # ventana con el sol que sale
    wx, wy, ww, wh = 600, 170, 380, 430
    ctx.save(); rrect(ctx, wx, wy, ww, wh, 40); ctx.clip()
    g = cairo.LinearGradient(0, wy, 0, wy + wh); g.add_color_stop_rgba(0, *mix(rgb('#ffb38a'), rgb('#8fd3ff'), ksun)); g.add_color_stop_rgba(1, *mix(rgb('#ffe0b5'), rgb('#e3f6ff'), ksun))
    ctx.set_source(g); ctx.paint()
    sun(ctx, wx + ww / 2, wy + wh + 60 - 330 * ksun, 85, t); cloud(ctx, wx + 90 + 15 * math.sin(t * 0.3), wy + 110, 0.6)
    ctx.set_source_rgba(*rgb('#9fe08a')); ctx.arc(wx + 120, wy + wh + 120, 200, 0, 2 * math.pi); ctx.fill(); ctx.arc(wx + 330, wy + wh + 150, 200, 0, 2 * math.pi); ctx.fill()
    ctx.restore()
    ctx.set_line_width(22); ctx.set_source_rgba(1, 1, 1, 1); rrect(ctx, wx, wy, ww, wh, 40); ctx.stroke()
    ctx.set_line_width(12); ctx.move_to(wx + ww / 2, wy); ctx.line_to(wx + ww / 2, wy + wh); ctx.move_to(wx, wy + wh / 2); ctx.line_to(wx + ww, wy + wh / 2); ctx.stroke()
    for sx in (-1, 1):   # cortinitas
        ctx.set_source_rgba(*rgb('#ffb3d1')); x0 = wx - 30 if sx < 0 else wx + ww + 30
        ctx.move_to(x0, wy - 30); ctx.curve_to(x0 - sx * 60, wy + 150, x0 + sx * 10, wy + 300, x0 - sx * 70, wy + wh + 40); ctx.line_to(x0 + sx * 50, wy + wh + 40); ctx.line_to(x0 + sx * 50, wy - 30); ctx.close_path(); ctx.fill()
    # cuadrito con estrella
    ctx.set_source_rgba(1, 1, 1, 1); rrect(ctx, 120, 330, 220, 220, 30); ctx.fill(); shape(ctx, 'estrella', 230, 440, 70, '#ffcc33', t, seed=3)
    ground(ctx, FLOOR - 30, '#ffcf9e', t, wave=0)
    ctx.save(); ctx.translate(540, FLOOR + 190); ctx.scale(1, 0.22); ctx.set_source_rgba(*rgb('#9fd3ff', 0.6)); ctx.arc(0, 0, 480, 0, 2 * math.pi); ctx.fill(); ctx.restore()

def draw(ctx, t, cue):
    mk = cue['marks']
    M = [mk[f'l{i}'] for i in range(len(LYR))]
    ksun = ease((t - M[0] + 0.3) / 2.6)
    room(ctx, t, ksun)
    idx = -1
    for i in range(len(LYR)):
        if t >= M[i]: idx = i
    beat = math.sin((t / BEAT) % 1 * 2 * math.pi)
    mL, mA = talking(cue, t, 'L'), talking(cue, t, 'A')
    # Lalo: en la cama hasta "me lavo la carita"; salta al centro
    awake = t >= M[2] + 0.3
    kj = ease((t - M[4] + 0.2) / 1.0)
    hug = ease((t - M[8]) / 1.0) * (1 - ease((t - M[10] - 0.2) / 1.0))
    lx = BX + (500 - BX) * kj + 60 * hug; ly = 1290 + (FLOOR - 175 - 1290) * kj - 160 * math.sin(math.pi * kj)
    stretch = win(t, M[3] + 0.1, M[4] - 0.5, 0.5, 0.5)
    jump = 0
    if idx == 11: jump = 70 * abs(math.sin((t - M[11]) * math.pi / (2 * BEAT)))
    bed(ctx, BX, BY, BW, 'back')
    critter(ctx, 'lalo', lx, ly - jump - 30 * stretch, 150 + 25 * kj, t, mouth=mL, seed=5, sleep=not awake,
            squash=(-2.6 * stretch if stretch > 0.05 else (beat * 0.7 if kj > 0.9 else 0)), wave=max(stretch, 1.0 if idx >= 12 else 0), floor=kj > 0.9)
    if kj < 0.6:
        ctx.push_group(); bed(ctx, BX, BY, BW, 'blanket'); ctx.pop_group_to_source(); ctx.paint_with_alpha(1 - ease(kj / 0.6))
    if not awake:   # zzz
        for j in range(3):
            ph = ((t * 0.4) + j / 3) % 1
            ctx.save(); ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(40 + 30 * ph)
            ctx.set_source_rgba(*rgb('#7b6cf6', 0.8 * math.sin(math.pi * ph))); ctx.move_to(BX + 120 + 70 * ph, 1080 - 220 * ph); ctx.show_text('z'); ctx.restore()
    # lavarse la carita: gotitas y espuma
    if M[4] + 0.6 <= t < M[6]:
        ka = win(t, M[4] + 0.6, M[6] - 0.8, 0.4, 0.6)
        foam(ctx, lx, ly + 70, 0.75, n=6, seed=2, a=ka)
        for c in words_with(cue, 'chas'): droplets(ctx, lx, ly - 40, c, t, n=8, spread=260, seed=3)
    # Pompi con su lechita
    px = 870 - 170 * hug; py = FLOOR - 135 - jump
    critter(ctx, 'pompi', px, py, 135, t, mouth=max(mA, 0), seed=6, squash=-beat * 0.6, wave=1.0 if (t < M[0] or idx >= 13) else 0)
    kc = win(t, M[6] - 0.3, M[8] - 0.4, 0.5, 0.6)
    if kc > 0:
        ctx.push_group(); cup(ctx, px + 128, py + 20 - 30 * max(0, math.sin((t - M[7]) * 5)) * (idx == 7), 72); ctx.pop_group_to_source(); ctx.paint_with_alpha(kc)
    # abrazo: corazoncitos que suben
    if hug > 0.2:
        for j in range(5):
            ph = ((t - M[8]) * 0.45 + j / 5) % 1
            heart(ctx, 640 + 150 * math.sin(j * 2.1 + t * 0.8), 1280 - 300 * ph, 38 + 6 * (j % 2), a=hug * math.sin(math.pi * ph))
    # ¡a jugar!: pelota que rebota entre los dos
    kb = ease((t - M[10] - 0.2) / 0.6)
    if kb > 0:
        ph = ((t - M[10]) / (4 * BEAT)) % 1; bx = 500 + (870 - 500) * (0.5 - 0.5 * math.cos(2 * math.pi * ph))
        by = 1200 - 190 * abs(math.sin(2 * math.pi * ph))
        ctx.push_group(); striped_ball(ctx, bx, by, 70, t, '#ff6b6b', spin=t * 2); ctx.pop_group_to_source(); ctx.paint_with_alpha(kb)
    # palabra grande
    Y = 830
    if idx < 0: word(ctx, '¡ARRIBA!', W / 2, Y, 160, '#3a9bff', k=pop((t - 0.2) / 0.6))
    else:
        w, c = LYR[idx][3], LYR[idx][4]
        tp = M[idx]
        if w == '¡CHAS!': tp = max([a for a in words_with(cue, 'chas') if a >= M[idx]][:1] or [M[idx]])
        if w == '¡ÑAM!': tp = min([a for a in words_with(cue, 'ñam') if a >= M[idx]] or [M[idx]])
        if t >= tp: word(ctx, w, W / 2, Y, 150 if len(w) > 7 else 170, c, k=pop((t - tp) / 0.5))
