"""bebe-9 — Canción original "Plic, plic, plic" (día de lluvia): llueve suave, Pompi abre el paraguas,
Lalo salta en los charcos con sus botitas, sale el sol y aparece el arcoíris. Sin truenos ni nada que asuste."""
import math
from baby import *

NAME = 'bebe-9'
BPM = 88; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)
LYR = [  # (compás, voz, texto, palabra grande)
    (1, 'MC', 'Cae la lluvia,', 'LLUVIA'),
    (2, 'MC', '¡plic, plic, plic!', '¡PLIC!'),
    (3, 'A', 'Abro mi paraguas,', 'PARAGUAS'),
    (4, 'MC', '¡plic, plic, plic!', '¡PLIC!'),
    (5, 'L', 'Salto en los charcos,', 'CHARCOS'),
    (6, 'L', '¡chap, chap, chap!', '¡CHAP!'),
    (7, 'MC', 'Botitas de agua,', 'BOTITAS'),
    (8, 'L', '¡chap, chap, chap!', '¡CHAP!'),
    (9, 'MC', 'Sale el solcito...', 'SOL'),
    (10, 'MC', '¡y un arcoíris!', 'ARCOÍRIS'),
    (11, 'MC', 'Chau, nubecita,', '¡CHAU!'),
    (12, 'A', '¡qué lindo día!', '¡LINDO!'),
]
SOL = 9   # compás en que sale el sol

def words_with(cue, s):
    return [a for l in cue['lines'] for w, a, b in l['words'] if s in w.lower()]

def build(tl):
    import baby_audio as ba
    tl.L('h0', 'MC', '¡Llueve!', at=0.3, block=False)
    for i, (k, v, txt, _) in enumerate(LYR):
        tl.L(f'l{i}', v, txt, at=k * BAR + 0.08, block=False); tl.marks[f'l{i}'] = round(k * BAR, 3)
    tl.L('o', 'L', '¡Chau, chau!', at=13 * BAR + 0.1, block=False); tl.marks['o'] = round(13 * BAR, 3)
    cue = dict(lines=tl.lines)
    for j, at in enumerate(words_with(cue, 'plic')): tl.S(ba.sfx_drip(1300 + 150 * (j % 3), 0.9), at + 0.02)
    for at in words_with(cue, 'chap'): tl.S(ba.sfx_splash(0.7), at)
    tl.S(ba.sfx_twinkle('F'), SOL * BAR + 0.2, 0.8); tl.S(ba.sfx_slide_up(0.7), (SOL + 1) * BAR + 0.1)
    dur = 14 * BAR + 0.6
    mel = [(4, 1, 1), (4, 1, 1), (2, 1, 2), (4, 1, 1), (4, 1, 1), (2, 1, 2),
           (5, 1, 1), (4, 1, 1), (3, 1, 1), (2, 1, 1), (1, 1, 2), (None, 1, 2)]
    rain = ba.rain_bed(SOL * BAR + 1.0) * 0.8
    import numpy as np
    n = len(rain); rain *= np.minimum(1, np.minimum(np.arange(n) / ba.SR / 0.8, (n / ba.SR - np.arange(n) / ba.SR) / 1.5))[:, None]
    return dur, [(0, ba.song_bed(dur, 'F', BPM, prog=(0, 5, 3, 4), lead='bell', comp='uke', seed=111, melody=mel, gain_lead=0.55), 1.0), (0, rain, 0.35)]

PX, PY, PR = 300, 1300, 175      # Pompi
LX, LY, LR = 790, 1400, 140      # Lalo
UTOP = PY - PR - 215

def sky(ctx, t, sunny):
    if sunny: background(ctx, t, '#9fd8ff', '#fff6dc', dots=['#ffffff', '#fff3a8'])
    else: background(ctx, t, '#b7cce6', '#e9eff7', dots=['#ffffff'])

def draw(ctx, t, cue):
    mk = cue['marks']
    tsol = mk[f'l{SOL - 1}']
    k_sun = ease((t - tsol) / 1.6)
    sky(ctx, t, False)
    if k_sun > 0: ctx.push_group(); sky(ctx, t, True); ctx.pop_group_to_source(); ctx.paint_with_alpha(k_sun)
    idx = -1
    for i in range(len(LYR)):
        if t >= mk[f'l{i}']: idx = i
    if t >= mk['o']: idx = len(LYR)
    mC = talking(cue, t, 'MC'); mA = talking(cue, t, 'A'); mL = talking(cue, t, 'L')
    beat = math.sin((t / BEAT) % 1 * 2 * math.pi)
    # sol y arcoíris
    if k_sun > 0: sun(ctx, 830, 330 + 120 * (1 - k_sun), 95 * k_sun + 1, t)
    tr = mk[f'l{SOL}']
    if t > tr - 0.2:
        ctx.save(); rainbow(ctx, W / 2, 1450, 720, ease((t - tr + 0.2) / 1.8), 0.9); ctx.restore()
    # nube que canta; se corre al costado cuando sale el sol
    cx = W / 2 - 330 * ease((t - tsol) / 2.0); cy = 400 + 10 * math.sin(t * 0.8)
    rain_cloud(ctx, cx, cy, 1.15 - 0.35 * ease((t - tsol) / 2.0), t, mouth=mC if t < tsol + BAR * 3 else 0, seed=3)
    # lluvia suave (gotas lentas) hasta que sale el sol
    ra = 1 - ease((t - tsol) / 1.2)
    uo = ease((t - mk['l2'] - 0.2) / 0.7)
    if ra > 0:
        for i in range(26):
            ph = (i * 0.618) % 1; x = 150 + ((i * 0.37) % 1) * 780
            y = cy + 120 + ((t * 420 + ph * 1100) % 1100)
            if uo > 0.5 and abs(x - PX) < 240 and y > UTOP - 10: continue   # el paraguas tapa
            if y > 1480: continue
            raindrop(ctx, x, y, 15, 0.85 * ra * ease((t - 0.1) / 0.6))
    ground(ctx, 1460, '#9fe08a', t, wave=12)
    for i in range(6):
        x = 90 + i * 180; y = 1770 + 40 * (i % 2)
        ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#b8a1ff'][i % 3]))
        for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + 15 * math.cos(a), y + 15 * math.sin(a), 11, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 8, 0, 2 * math.pi); ctx.fill()
    # charco de Lalo
    CH = words_with(cue, 'chap') + words_with(cue, 'salto')
    last = max([c for c in CH if c <= t], default=-9)
    puddle(ctx, LX, LY + LR + 40, 230, t, ripple=t - last)
    # Pompi con su paraguas (se abre en "Abro mi paraguas")
    critter(ctx, 'pompi', PX, PY, PR, t, mouth=max(mA, 0), seed=1, squash=beat, wave=1.0 if idx >= len(LYR) - 1 else 0)
    if uo > 0:
        ctx.save(); ctx.translate(PX + 60, UTOP); ctx.scale(0.2 + 0.8 * uo, 1); umbrella(ctx, 0, 0, 230, '#ff7aa8', tilt=0.05 * math.sin(t * 1.5)); ctx.restore()
    # Lalo salta en cada "chap"
    jump = 0
    for c in CH:
        a = (t - (c - 0.4)) / 0.4
        if 0 <= a <= 1: jump = math.sin(math.pi * a) * 110
    ly = LY - jump
    critter(ctx, 'lalo', LX, ly, LR, t, mouth=mL, seed=5, squash=-0.8 if 0 < t - last < 0.15 else (beat if jump == 0 else 0.6),
            wave=1.0 if idx >= len(LYR) else 0, floor=False)
    for sx in (-1, 1):   # botitas amarillas
        rrect(ctx, LX + sx * 55 - 38, ly + LR * 0.75, 76, 70, 22); ctx.set_source_rgba(*rgb('#ffd23f')); ctx.fill()
        ctx.set_source_rgba(*rgb('#f0b400')); ctx.rectangle(LX + sx * 55 - 38, ly + LR * 0.75 + 12, 76, 10); ctx.fill()
    if mk['l6'] <= t < mk['l7'] - 0.3: glow_ring(ctx, LX, ly + LR * 0.95, 150, t)
    for j, c in enumerate(words_with(cue, 'chap')): droplets(ctx, LX, LY + LR + 30, c, t, n=7, spread=230, seed=j)
    # palabra grande
    PL = words_with(cue, 'plic') + words_with(cue, 'chap')
    if idx < 0: word(ctx, '¡LLUEVE!', W / 2, 760, 160, '#2f7bff', k=pop((t - 0.3) / 0.7))
    elif idx < len(LYR):
        w = LYR[idx][3]
        if w in ('¡PLIC!', '¡CHAP!'):
            tp = next((p for p in PL if p >= mk[f'l{idx}']), mk[f'l{idx}']); kk = pop((t - tp) / 0.4) if t >= tp else 0
        else: kk = pop((t - mk[f'l{idx}']) / 0.5)
        col = {'¡PLIC!': '#2f7bff', 'LLUVIA': '#2f7bff', 'PARAGUAS': '#ff5ca8', 'CHARCOS': '#00a6c8', '¡CHAP!': '#00a6c8', 'BOTITAS': '#f2a900',
               'SOL': '#ff9800', 'ARCOÍRIS': '#7b6cf6', '¡CHAU!': '#ff5ca8', '¡LINDO!': '#00b39b'}[w]
        word(ctx, w, W / 2, 760, 150, col, k=kk)
    else: word(ctx, '¡CHAU!', W / 2, 760, 170, '#ff5ca8', k=pop((t - mk['o']) / 0.5))
