"""bebe-5 — Canción original "Hola, hola" (saludar con la manito al sol, la nube, la flor y a Lalo)."""
import math
from baby import *

NAME = 'bebe-5'
BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)
LYR = [  # (compás, voz, texto, quién aparece)
    (2, 'MC', 'Hola, hola, ¿cómo estás?', None),
    (3, 'MC', 'Muevo la manito, ¡así, así!', None),
    (4, 'MC', 'Hola, sol, ¡qué lindo estás!', 'sol'),
    (5, 'MC', 'Muevo la manito, ¡así, así!', 'sol'),
    (6, 'MC', 'Hola, nube, ¡vamos a jugar!', 'nube'),
    (7, 'MC', 'Muevo la manito, ¡así, así!', 'nube'),
    (8, 'MC', 'Hola, flor, ¡qué lindo olor!', 'flor'),
    (9, 'MC', 'Muevo la manito, ¡así, así!', 'flor'),
    (10, 'MC', 'Hola, Lalo, ¡a saludar!', 'lalo'),
    (11, 'MC', 'Muevo la manito, ¡así, así!', 'lalo'),
    (12, 'MC', 'Hola, hola, ¿cómo estás?', 'todos'),
    (13, 'A', '¡Chau, chau, bebé!', 'todos'),
]
WORDS = {None: '¡HOLA!', 'sol': 'SOL', 'nube': 'NUBE', 'flor': 'FLOR', 'lalo': 'LALO', 'todos': '¡HOLA!'}

def build(tl):
    import baby_audio as ba
    for i, (k, v, txt, who) in enumerate(LYR):
        tl.L(f'l{i}', v, txt, at=k * BAR + 0.05, block=False)
        tl.marks[f'l{i}'] = round(k * BAR, 3)
        if who and (i == 0 or LYR[i - 1][3] != who): tl.S(ba.sfx_pop(650), k * BAR, 0.8)
    dur = 15 * BAR + 0.5
    mel = [(4, 1, 1), (4, 1, 1), (2, 1, 1), (4, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 2),
           (3, 1, 1), (3, 1, 1), (1, 1, 1), (3, 1, 1), (2, 1, 1), (0, 1, 1), (2, 1, 2)]
    return dur, [(0, ba.song_bed(dur, 'C', BPM, prog=(0, 4, 0, 4, 3, 0, 4, 0), lead='xylo', comp='uke', seed=51, melody=mel, gain_lead=0.6), 1.0)]

def flower(ctx, x, y, r, t, mouth=0, seed=0):
    ctx.set_source_rgba(*rgb('#4caf50')); ctx.set_line_width(r * 0.16)
    ctx.move_to(x, y + r * 0.6); ctx.curve_to(x + 10 * math.sin(t), y + r * 1.6, x, y + r * 2.2, x, y + r * 3.0); ctx.stroke()
    ctx.save(); ctx.translate(x - r * 0.45, y + r * 1.9); ctx.rotate(-0.6); ctx.scale(1, 0.45); ctx.arc(0, 0, r * 0.4, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    for j in range(6):
        a = j * math.pi / 3 + 0.1 * math.sin(t)
        ball(ctx, x + r * 0.85 * math.cos(a), y + r * 0.85 * math.sin(a), r * 0.5, '#ff8fc7')
    ball(ctx, x, y, r * 0.75, '#ffd23f'); face(ctx, x, y + r * 0.05, r * 0.62, t, mouth=mouth, seed=seed)

def cloud_face(ctx, x, y, s, t, mouth=0):
    cloud(ctx, x, y, s, 1.0); face(ctx, x + 5 * s, y + 10 * s, 55 * s, t, mouth=mouth, seed=6)

def draw(ctx, t, cue):
    mk = cue['marks']
    background(ctx, t, '#9fd8ff', '#fff4e0', dots=['#ffffff'])
    ground(ctx, 1640, '#8fdc7a', t)
    idx = -1
    for i in range(len(LYR)):
        if t >= mk[f'l{i}']: idx = i
    who = LYR[idx][3] if idx >= 0 else None
    mC = talking(cue, t, 'MC'); mA = talking(cue, t, 'A')
    beatph = (t / BEAT) % 1
    # aparecen y se quedan: sol, nube, flor, Lalo
    first = {}
    for i, (_, _, _, w) in enumerate(LYR):
        if w and w not in first: first[w] = mk[f'l{i}']
    def k_of(w): return pop((t - first[w]) / 0.7) if w in first and t >= first[w] else 0
    act = lambda w: who == w or who == 'todos'
    if k_of('sol') > 0: sun(ctx, 190, 300, 120 * k_of('sol'), t) if not act('sol') else (sun(ctx, 190, 300, 120 * k_of('sol') * (1 + 0.04 * math.sin(t * 6)), t))
    if k_of('nube') > 0: cloud_face(ctx, 820 + 15 * math.sin(t * 0.5), 360, 1.5 * k_of('nube'), t, mouth=0)
    if k_of('flor') > 0: flower(ctx, 170, 1330, 80 * k_of('flor'), t, seed=2)
    if k_of('lalo') > 0:
        critter(ctx, 'lalo', 935, 1480, 125 * k_of('lalo'), t, seed=5, wave=1.0 if act('lalo') else 0.0, mouth=0)
    # Pompi canta y saluda con la manito (alita)
    critter(ctx, 'pompi', W / 2, 1290, 250, t, mouth=max(mC, mA), wave=1.0 if t >= BAR * 2 else 0.4, squash=math.sin(beatph * 2 * math.pi))
    # palabra grande
    if idx >= 0:
        w = WORDS[who]; li = idx
        while li > 0 and WORDS[LYR[li - 1][3]] == w: li -= 1
        if idx == len(LYR) - 1: w = '¡CHAU!'; li = idx
        word(ctx, w, W / 2, 760, 160, {'sol': '#ffa000', 'nube': '#4d96ff', 'flor': '#ff5ca8', 'lalo': '#3a86ff'}.get(who, '#ff8c42'),
             k=pop((t - mk[f'l{li}']) / 0.5))
    else:
        word(ctx, '¡HOLA!', W / 2, 760, 160, '#ff8c42', k=pop((t - BAR * 0.5) / 0.7))
