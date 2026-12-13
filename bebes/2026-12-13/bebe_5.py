"""bebe-5 — Canción original "¿Dónde está?" (partes de la carita con Lalo: ojitos, nariz, boca, orejas y manitos)."""
import math
from baby import *

NAME = 'bebe-5'
BPM = 92; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)
LYR = [  # (compás, texto, parte que se marca, palabra)
    (1, '¿Dónde están los ojitos?', 'ojos', None),
    (2, '¡Acá están, acá están!', 'ojos', 'OJITOS'),
    (3, '¿Dónde está la nariz?', 'nariz', None),
    (4, '¡Acá está, acá está!', 'nariz', 'NARIZ'),
    (5, '¿Dónde está la boquita?', 'boca', None),
    (6, '¡Acá está, acá está!', 'boca', 'BOCA'),
    (7, '¿Y las orejitas?', 'orejas', None),
    (8, '¡Acá están, acá están!', 'orejas', 'OREJAS'),
    (9, '¿Y las manitos?', 'manos', None),
    (10, '¡Aplaudimos, plas, plas!', 'manos', 'MANOS'),
]
CX, CY, R = W / 2, 1150, 300

def build(tl):
    import baby_audio as ba
    tl.L('h0', 'A', '¡Jugamos con la carita!', at=0.3, block=False)
    for i, (k, txt, part, w) in enumerate(LYR):
        tl.L(f'l{i}', 'MC', txt, at=k * BAR + 0.08, block=False); tl.marks[f'l{i}'] = round(k * BAR, 3)
        if w: tl.S(ba.sfx_twinkle('D', 0.7), k * BAR, 0.8)
    for j in range(4): tl.S(ba.clap(1.0), 10 * BAR + 1.2 + j * BEAT, 1.0)
    tl.L('o', 'A', '¡Muy bien, bebé! ¡Chau!', at=11 * BAR + 0.6, block=False); tl.marks['o'] = round(11 * BAR + 0.5, 3)
    dur = 12 * BAR + 1.4
    mel = [(0, 1, 1), (2, 1, 1), (4, 1, 1), (2, 1, 1), (3, 1, 1), (1, 1, 1), (4, 1, 2),
           (4, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 1), (1, 1, 1), (2, 1, 1), (0, 1, 2)]
    return dur, [(0, ba.song_bed(dur, 'D', BPM, prog=(0, 4, 4, 0, 3, 0, 4, 0), lead='xylo', comp='uke', seed=105, melody=mel, gain_lead=0.6), 1.0)]

def spots(part, bob):
    y = CY + bob
    return {'ojos': [(CX - 0.34 * R, y - 0.08 * R, 0.3 * R), (CX + 0.34 * R, y - 0.08 * R, 0.3 * R)],
            'nariz': [(CX, y + 0.07 * R, 0.15 * R)],
            'boca': [(CX, y + 0.25 * R, 0.27 * R)],
            'orejas': [(CX - 0.68 * R, y - 0.72 * R, 0.4 * R), (CX + 0.68 * R, y - 0.72 * R, 0.4 * R)],
            'manos': []}[part]

def draw(ctx, t, cue):
    mk = cue['marks']; mA = talking(cue, t, 'A'); mC = talking(cue, t, 'MC')
    background(ctx, t, '#c6f0d8', '#fff6d9', dots=['#ffffff', '#c8b6ff'])
    sun(ctx, 160, 250, 75, t); cloud(ctx, 820 + 20 * math.sin(t * .2), 270, 0.85)
    ground(ctx, 1600, '#9fe08a', t, wave=12)
    idx = -1
    for i in range(len(LYR)):
        if t >= mk[f'l{i}']: idx = i
    bob = 10 * math.sin(t / BEAT * math.pi)
    # Lalo grande, quieto y de frente (para que el aro marque justo la parte)
    critter(ctx, 'lalo', CX, CY + bob, R, t, seed=5, mouth=0, tilt=0.0, squash=0.0)
    ctx.save(); ctx.translate(CX, CY + bob + 0.07 * R); ctx.scale(1.25, 0.9); ctx.set_source_rgba(*rgb('#3b3561')); ctx.arc(0, 0, 0.075 * R, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.7); ctx.arc(-0.025 * R, -0.025 * R, 0.022 * R, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    # manitos (patitas) adelante: aplauden en el compás 10
    clap = idx == 9 and t > mk['l9'] + 1.2
    d = 0.42 * R if not clap else 0.42 * R - 0.3 * R * abs(math.sin((t - mk['l9'] - 1.2) * math.pi / BEAT))
    pr = 0.25 * R * (1.12 if idx in (8, 9) else 1)
    for sx in (-1, 1):
        ball(ctx, CX + sx * d, CY + bob + 0.72 * R, pr, '#6bb8f2')
        ctx.set_source_rgba(*rgb('#ffc2d1')); ctx.arc(CX + sx * d, CY + bob + 0.75 * R, pr * 0.45, 0, 2 * math.pi); ctx.fill()
    # aro de luz en la parte que se nombra
    if 0 <= idx and t < mk['o']:
        part = LYR[idx][2]; li = idx if LYR[idx][3] is None else idx - 1
        k = ease((t - mk[f'l{li}'] - 0.3) / 0.6) * (1 - ease((t - mk[f'l{li}'] - 2 * BAR + 0.5) / 0.5))
        if part == 'manos':
            for sx in (-1, 1): glow_ring(ctx, CX + sx * d, CY + bob + 0.72 * R, pr * 1.3 * max(k, 0.01), t, '#ffd23f')
        else:
            for (x, y, r) in spots(part, bob):
                if k > 0.01: glow_ring(ctx, x, y, r * (0.6 + 0.4 * k), t, '#ffd23f')
    critter(ctx, 'pompi', 150, 1730, 95, t, mouth=mA, seed=2, wave=1.0 if t < 2.5 or t >= mk['o'] else 0.0)
    # palabra grande
    if idx < 0:
        word(ctx, '¡LA CARITA!', W / 2, 520, 140, '#ff6b9a', k=pop((t - 0.4) / 0.7))
    elif t >= mk['o']:
        word(ctx, '¡MUY BIEN!', W / 2, 520, 140, '#ff6b9a', k=pop((t - mk['o']) / 0.6))
    elif LYR[idx][3]:
        word(ctx, LYR[idx][3], W / 2, 520, 150, ['#4d96ff', '#ff8c42', '#ff5c8a', '#7b6cf6', '#2bb673'][idx // 2], k=pop((t - mk[f'l{idx}']) / 0.5))
    else:
        word(ctx, '¿DÓNDE?', W / 2, 520, 140, '#8a7fd1', k=pop((t - mk[f'l{idx}'] - 0.2) / 0.5))
