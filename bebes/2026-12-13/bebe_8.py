"""bebe-8 — Los instrumentos musicales (estímulo): tambor, xilofón, maracas, trompeta y campanita, con su sonido.
Al final tocan todos juntos y Lalo baila."""
import math
from baby import *

NAME = 'bebe-8'
MIX = dict(voice_db=-16, bed_db=-26, sfx_db=-19, duck=0.4)
INS = [  # tipo, nombre, onomatopeya, palabra, color
    ('tambor', 'el tambor', '¡Bum, bum, bum!', '¡BUM!', '#ff5c5c'),
    ('xilofon', 'el xilofón', '¡Tilín, tilín!', '¡TILÍN!', '#7b6cf6'),
    ('maracas', 'las maracas', '¡Chiqui, chiqui!', '¡CHIQUI!', '#ff8c1a'),
    ('trompeta', 'la trompeta', '¡Tu, tu, tuuu!', '¡TUTÚ!', '#e0a000'),
    ('campanita', 'la campanita', '¡Din, don!', '¡DIN DON!', '#ff5c8a'),
]

def build(tl):
    import baby_audio as ba
    snd = [lambda: ba.sfx_drum(3), lambda: ba.sfx_xylo_run('C'), lambda: ba.sfx_maracas(6), lambda: ba.sfx_trumpet('C'), lambda: ba.sfx_bell_ring('G', n=4)]
    slen = [1.4, 1.4, 1.3, 1.5, 1.6]
    tl.W(0.15); tl.S(ba.sfx_twinkle('C'), 0.1, 0.7)
    tl.L('h1', 'A', '¡Vamos a hacer música!', gap=0.0)
    for i, (k, nom, ono, *_r) in enumerate(INS):
        tl.W(0.5); tl.M(f'v{i}')
        art = 'Es' if not nom.startswith('las') else 'Son'
        tl.L(f'n{i}', 'M', f'¡{art} {nom}!', gap=0.7)
        tl.M(f's{i}', gap=0.35, adv=True); tl.S(snd[i](), tl.t, 1.0); tl.W(slen[i])
        tl.L(f'o{i}', 'MC', ono, gap=0.15)
        if i == 2: tl.L('lalo', 'L', '¡Otra vez!', gap=0.35); tl.M('s2b', gap=0.3, adv=True); tl.S(snd[i](), tl.t, 1.0); tl.W(slen[i])
        tl.W(0.5)
    tl.W(0.3); tl.M('fin'); tl.L('f1', 'M', '¡Todos juntos!', gap=0.1)
    tl.M('band', gap=0.3, adv=True)
    # la banda: una frase corta con todos (tambor suave, xilofón, campanita)
    import numpy as np
    for j, deg in enumerate((0, 2, 4, 7, 4, 2, 0, 12)):
        tl.S(ba.xylo(ba.hz(ba.midi('C', 5) + deg), 0.7, 0.4), tl.t + j * 0.34)
        if j % 2 == 0: tl.S(ba.sfx_drum(1) * 0.6, tl.t + j * 0.34)
        tl.S(ba.sfx_maracas(1) * 0.6, tl.t + j * 0.34 + 0.17)
    tl.S(ba.sfx_bell_ring('C', 0.8, n=2), tl.t + 8 * 0.34)
    tl.W(8 * 0.34 + 0.6)
    tl.L('f2', 'A', '¡Bravo! ¡Chau, chau!', gap=0.2)
    dur = tl.t + 1.6
    mel = [(0, 1, 1), (2, 1, 1), (4, 1, 1), (2, 1, 1), (3, 1, 2), (1, 1, 2), (2, 1, 1), (0, 1, 1), (1, 1, 1), (4, 0, 1), (0, 1, 4)]
    return dur, [(0, ba.song_bed(dur, 'C', 96, prog=(0, 4, 3, 4), lead='bell', comp='uke', seed=101, melody=mel, gain_lead=0.35, drums=False), 1.0)]

def stage(ctx, t):
    background(ctx, t, '#ffe9c4', '#ffd6e8', dots=['#ffffff', '#fff3a8'])
    # cortinas redondeadas a los costados (escenario de juguete)
    for sx in (-1, 1):
        x0 = 0 if sx < 0 else W
        ctx.move_to(x0, 0); ctx.line_to(x0 - sx * 170, 0); ctx.curve_to(x0 - sx * 120, 600, x0 - sx * 60, 900, x0 - sx * 110, 1500); ctx.line_to(x0, 1500); ctx.close_path()
        ctx.set_source_rgba(*rgb('#ff8fab')); ctx.fill()
    ctx.set_source_rgba(*rgb('#ff8fab')); ctx.rectangle(0, 0, W, 90); ctx.fill()
    for i in range(9): ball(ctx, 60 + i * 120, 90, 50, '#ff9fba')
    rrect(ctx, -40, 1480, W + 80, 500, 60); ctx.set_source_rgba(*rgb('#e8b98a')); ctx.fill()
    ctx.set_source_rgba(*rgb('#d9a774')); ctx.set_line_width(5)
    for y in (1580, 1690, 1800): ctx.move_to(0, y); ctx.line_to(W, y); ctx.stroke()

def notes(ctx, x, y, t0, t, n=4, col='#7b6cf6'):
    """notitas que suben despacio mientras suena"""
    a = t - t0
    if a < 0 or a > 2.6: return
    for j in range(n):
        aa = a - j * 0.3
        if aa < 0: continue
        k = 1 - ease((aa - 1.6) / 0.6)
        note_glyph(ctx, x + (j - n / 2) * 110 + 30 * math.sin(aa * 2 + j), y - 160 * aa, 1.1, ['#7b6cf6', '#ff5c8a', '#2f9bff', '#00b39b'][j % 4], k)

def draw(ctx, t, cue):
    mk = cue['marks']; stage(ctx, t)
    mA = talking(cue, t, 'A'); mC = talking(cue, t, 'MC'); mL = talking(cue, t, 'L')
    n = len(INS); i = -1
    for j in range(n):
        if t >= mk[f'v{j}']: i = j
    if t >= mk['fin']: i = n
    dance = 0
    if i < 0:
        critter(ctx, 'pompi', W / 2, 1180, 230, t, mouth=mA, wave=1.0)
        critter(ctx, 'lalo', 870, 1520, 120, t, seed=5)
        word(ctx, '¡MÚSICA!', W / 2, 600, 170, '#ff5c8a', k=pop((t - 0.3) / 0.7))
        notes(ctx, W / 2, 900, 0.3, t)
        return
    if i >= n:
        tf = t - mk['fin']; tb = mk['band']
        play = 1.0 if tb <= t < tb + 3.0 else 0.0
        pos = [('tambor', 270, 1250, 0.55), ('xilofon', 800, 1280, 0.5), ('maracas', 270, 830, 0.45), ('trompeta', 760, 760, 0.5), ('campanita', 540, 470, 0.42)]
        for j, (k, x, y, s) in enumerate(pos):
            ss = s * pop((tf - j * 0.12) / 0.6)
            if ss > 0.01: instrument(ctx, k, x, y + 10 * math.sin(t * 3 + j) * play, ss, t, hit=play * (0.5 + 0.5 * math.sin(t * 9 + j)), mouth=mC, seed=j)
        critter(ctx, 'pompi', 330, 1640, 120, t, mouth=mA, wave=1.0, seed=1, squash=math.sin(t * 6) * play)
        critter(ctx, 'lalo', 760, 1650, 120, t, mouth=mL, wave=1.0, seed=5, squash=math.sin(t * 6 + 1) * play, tilt=0.15 * math.sin(t * 3) * play)
        if play: notes(ctx, W / 2, 1100, tb, t, n=5)
        f2 = next(l for l in cue['lines'] if l['id'] == 'f2')
        if t < f2['start']: word(ctx, '¡TODOS!', W / 2, 250, 140, '#7b6cf6', k=pop((tf - 0.2) / 0.6))
        else: word(ctx, '¡BRAVO!', W / 2, 250, 150, '#ff5c8a', k=pop((t - f2['start']) / 0.5))
        return
    k, nom, ono, big, col = INS[i]
    ti = mk[f'v{i}']; ts = mk[f's{i}']; nxt = mk[f'v{i + 1}'] if i + 1 < n else mk['fin']
    a = ease((t - ti) / 0.6) * (1 - ease((t - (nxt - 0.5)) / 0.5))
    playing = (ts <= t < ts + 1.5) or (i == 2 and mk['s2b'] <= t < mk['s2b'] + 1.4)
    hit = 0.5 + 0.5 * math.sin((t - ts) * 2 * math.pi * 2.4) if playing else 0
    s = {'tambor': 1.0, 'xilofon': 1.0, 'maracas': 0.95, 'trompeta': 1.0, 'campanita': 0.9}[k] * (0.6 + 0.4 * pop((t - ti) / 0.7))
    ctx.push_group()
    instrument(ctx, k, W / 2, 1150, s, t, hit=hit, mouth=mC if t > ts else 0, seed=i)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    if playing: notes(ctx, W / 2, 820, ts if t < ts + 1.5 else mk['s2b'], t, col=col)
    o = next(l for l in cue['lines'] if l['id'] == f'o{i}')
    name = nom.split()[1].upper()
    if t < o['start'] - 0.1: word(ctx, name, W / 2, 360, 130, col, k=pop((t - ti - 0.6) / 0.6) * a)
    else: word(ctx, big, W / 2, 360, 160, col, k=pop((t - o['start'] + 0.1) / 0.5) * a)
    # Lalo mira y baila cuando suena
    critter(ctx, 'lalo', 900, 1640, 115, t, mouth=mL, seed=5, squash=math.sin(t * 6) if playing else None,
            tilt=0.12 * math.sin(t * 3) if playing else None, wave=1.0 if mL > 0 else 0)
