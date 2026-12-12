"""bebe-1 — Colores con Pompi (estímulo: globos de colores, palabra grande, voz dulce)."""
import math
from baby import *

NAME = 'bebe-1'
COLS = [('ROJO', '#ff5a5f', 'Un globo rojo'), ('AZUL', '#3d8bfd', 'Un globo azul'), ('AMARILLO', '#ffc93c', 'Un globo amarillo'),
        ('VERDE', '#3ccf6e', 'Un globo verde'), ('ROSA', '#ff7eb6', 'Un globo rosa')]
BGS = {'intro': ('#bfe8ff', '#fff3d6'), 'ROJO': ('#ffd6d6', '#fff1e6'), 'AZUL': ('#d3e6ff', '#eef7ff'), 'AMARILLO': ('#fff1bf', '#fffbe9'),
       'VERDE': ('#d4f7df', '#f2fff4'), 'ROSA': ('#ffdcee', '#fff3f9')}

def build(tl):
    import baby_audio as ba
    tl.W(0.6); tl.M('intro')
    tl.S(ba.sfx_twinkle('C'), 0.4)
    tl.L('h1', 'A', '¡Hola, bebé! ¡Soy Pompi!', gap=0.2)
    tl.L('h2', 'M', '¡Vamos a ver colores!', gap=0.35)
    for i, (w, c, frase) in enumerate(COLS):
        tl.W(0.5); tl.M(f'c{i}'); tl.S(ba.sfx_slide_up(), tl.t)
        tl.L(f'w{i}', 'M', f'¡{w.capitalize()}!', gap=0.9)
        tl.M(f'w{i}')
        tl.L(f'f{i}', 'M', f'{frase}.', gap=0.45)
        tl.L(f'p{i}', 'A', f'¡{w.capitalize()}!', gap=0.4)
        tl.S(ba.sfx_pop(700 + i * 80), tl.t + 0.1)
    tl.W(0.5); tl.M('fin'); tl.S(ba.sfx_twinkle('G'), tl.t)
    tl.L('o1', 'M', '¡Todos los colores!', gap=0.4)
    tl.L('o2', 'A', '¡Muy bien! ¡Chau, chau!', gap=0.4)
    dur = tl.t + 2.2
    return dur, [(0, ba.song_bed(dur, 'C', 100, seed=11), 1.0)]

def draw(ctx, t, cue):
    mk = cue['marks']; n = len(COLS)
    seg = 'intro'; k_i = -1
    for i in range(n):
        if t >= mk[f'c{i}'] - 0.3: seg = COLS[i][0]; k_i = i
    if t >= mk['fin'] - 0.3: seg = 'fin'
    # fondo con fundido suave entre colores
    prev = 'intro' if k_i <= 0 else COLS[k_i - 1][0]
    cur = BGS.get(seg, BGS['intro']) if seg != 'fin' else BGS['intro']
    t0 = mk[f'c{k_i}'] - 0.3 if k_i >= 0 and seg != 'fin' else (mk['fin'] - 0.3 if seg == 'fin' else 0)
    background(ctx, t, *BGS[prev] if seg != 'fin' else BGS[COLS[-1][0]])
    a = ease((t - t0) / 1.0)
    if a < 1:
        ctx.push_group(); background(ctx, t, *cur); ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    else:
        background(ctx, t, *cur)
    cloud(ctx, 200 + 20 * math.sin(t * .2), 260, 1.0); cloud(ctx, 860 - 20 * math.sin(t * .17), 380, 0.8)
    ground(ctx, 1640, '#8fdc7a', t)
    mouthA = talking(cue, t, 'A')
    if seg == 'intro':
        k = pop((t - mk['intro']) / 0.9)
        critter(ctx, 'pompi', W / 2, 1180, 260 * max(0.01, k), t, mouth=mouthA, wave=1.0)
        word(ctx, '¡HOLA!', W / 2, 520, 170, '#ff8c42', k=pop((t - 0.8) / 0.7))
        return
    if seg == 'fin':
        tf = t - mk['fin']
        for i, (w, c, _) in enumerate(COLS):
            x = 170 + i * 185; y = 560 + 40 * math.sin(t * 1.3 + i) - 40 * ease(tf / 1.5)
            balloon(ctx, x, y, 95, c, t, seed=i)
        critter(ctx, 'pompi', W / 2, 1300, 230, t, mouth=mouthA, wave=1.0)
        word(ctx, '¡CHAU!', W / 2, 1000, 150, '#ff6b9a', k=pop((t - mk['fin'] - 2.2) / 0.7)) if t > cue['lines'][-1]['start'] else None
        return
    i = k_i; w, c, _ = COLS[i]; tc = t - mk[f'c{i}']
    # globo que sube despacito desde abajo
    y = 1900 - (1900 - 760) * ease(tc / 1.6) + 18 * math.sin(t * 1.4)
    x = W / 2 + 25 * math.sin(t * 0.9)
    balloon(ctx, x, y, 230, c, t, seed=i)
    # brillitos alrededor cuando se nombra el color
    tw = t - mk[f'w{i}'] + 0.6
    if 0 < tw < 3:
        for j in range(6):
            ang = j * math.pi / 3 + t * 0.4
            sparkle(ctx, x + 330 * math.cos(ang), y + 330 * math.sin(ang), 26, a=math.sin(min(math.pi, tw / 3 * math.pi)))
    word(ctx, w, W / 2, 330, 175, '#f0a000' if w == 'AMARILLO' else c, k=pop((t - (mk[f'w{i}'] - 0.6)) / 0.6))
    critter(ctx, 'pompi', 820, 1460, 150, t, mouth=mouthA, seed=3)
