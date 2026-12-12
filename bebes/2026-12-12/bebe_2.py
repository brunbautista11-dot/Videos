"""bebe-2 — Animales de la granja y sus sonidos (estímulo)."""
import math
from baby import *

NAME = 'bebe-2'
ANI = [('vaca', 'la vaca', '¡Muuu!', '¡MUU!', '#8a5a44'), ('pato', 'el pato', '¡Cuac, cuac!', '¡CUAC!', '#f08c00'),
       ('oveja', 'la oveja', '¡Beee!', '¡BEE!', '#7b6cf6'), ('cerdito', 'el cerdito', '¡Oinc, oinc!', '¡OINC!', '#ff5c8a'),
       ('perrito', 'el perrito', '¡Guau, guau!', '¡GUAU!', '#c0702a')]

def build(tl):
    import baby_audio as ba
    tl.W(0.5); tl.S(ba.sfx_twinkle('G'), 0.4)
    tl.L('h1', 'M', '¡Vamos a la granja!', gap=0.3)
    tl.L('h2', 'A', '¿Quién vive acá?', gap=0.35)
    for i, (k, nom, snd, _, _) in enumerate(ANI):
        tl.W(0.4); tl.M(f'a{i}'); tl.S(ba.sfx_pop(520 + 60 * i), tl.t + 0.2)
        tl.L(f'n{i}', 'M', f'¡Es {nom}!', gap=0.6)
        tl.L(f'd{i}', 'M', f'{nom.capitalize()} dice...', gap=0.35)
        tl.M(f's{i}', gap=0.35)
        tl.L(f's{i}', 'MC', snd, gap=0.35)
    tl.W(0.5); tl.M('fin'); tl.S(ba.sfx_twinkle('D'), tl.t)
    tl.L('o1', 'M', '¡Todos los amigos de la granja!', gap=0.3)
    tl.L('o2', 'A', '¡Chau, chau!', gap=0.35)
    dur = tl.t + 2.0
    return dur, [(0, ba.song_bed(dur, 'G', 96, prog=(0, 3, 4, 0), lead='xylo', seed=21,
                                 melody=[(4, 1, 1), (4, 1, 1), (2, 1, 1), (0, 1, 1), (1, 1, 1), (2, 1, 1), (0, 1, 2)]), 1.0)]

def farm(ctx, t):
    background(ctx, t, '#a9dcff', '#e8f7ff', dots=['#ffffff'])
    sun(ctx, 160, 250, 85, t)
    cloud(ctx, 640 + 25 * math.sin(t * .2), 240, 0.9); cloud(ctx, 930, 420, 0.7)
    # colinas
    ctx.set_source_rgba(*rgb('#9be38a')); ctx.arc(250, 1500, 560, math.pi, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(*rgb('#86d977')); ctx.arc(900, 1560, 600, math.pi, 2 * math.pi); ctx.fill()
    # granero
    bx, by = 820, 1010
    ctx.set_source_rgba(*rgb('#e85d5d')); ctx.rectangle(bx - 130, by, 260, 220); ctx.fill()
    ctx.set_source_rgba(*rgb('#c94444')); ctx.move_to(bx - 160, by + 5); ctx.line_to(bx, by - 120); ctx.line_to(bx + 160, by + 5); ctx.close_path(); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.95); ctx.rectangle(bx - 55, by + 90, 110, 130); ctx.fill()
    ctx.set_source_rgba(*rgb('#e85d5d')); ctx.set_line_width(10); ctx.move_to(bx - 55, by + 90); ctx.line_to(bx + 55, by + 220); ctx.move_to(bx + 55, by + 90); ctx.line_to(bx - 55, by + 220); ctx.stroke()
    ground(ctx, 1600, '#7fd36b', t, wave=12)
    # cerca
    ctx.set_source_rgba(*rgb('#f6e0b5'))
    for x in range(30, W, 120):
        ctx.rectangle(x, 1440, 26, 170); ctx.fill()
    ctx.rectangle(0, 1480, W, 22); ctx.fill(); ctx.rectangle(0, 1550, W, 22); ctx.fill()
    # florcitas
    for i in range(9):
        x = 60 + i * 120; y = 1720 + 40 * (i % 2)
        ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#b8a1ff'][i % 3]))
        for j in range(5):
            a = j * 2 * math.pi / 5; ctx.arc(x + 16 * math.cos(a), y + 16 * math.sin(a), 11, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 9, 0, 2 * math.pi); ctx.fill()

def draw(ctx, t, cue):
    mk = cue['marks']; farm(ctx, t)
    mA = talking(cue, t, 'A'); mC = talking(cue, t, 'MC')
    if t < mk['a0']:
        critter(ctx, 'pompi', W / 2, 1280, 220, t, mouth=mA, wave=1.0)
        word(ctx, '¡LA GRANJA!', W / 2, 640, 140, '#ff8c42', k=pop((t - 0.6) / 0.7))
        return
    if t >= mk['fin'] - 0.2:
        tf = t - mk['fin']
        for i, (k, *_r) in enumerate(ANI):
            x = 150 + i * 195; y = 1330 + (40 if i % 2 else 0)
            critter(ctx, k, x, y, 95 * pop((tf - i * 0.12) / 0.6), t, seed=i, mouth=mC)
        critter(ctx, 'pompi', W / 2, 1010, 140, t, mouth=mA, wave=1.0)
        if t > cue['lines'][-1]['start']: word(ctx, '¡CHAU!', W / 2, 520, 150, '#ff6b9a', k=pop((t - cue['lines'][-1]['start']) / 0.6))
        return
    i = max(j for j in range(len(ANI)) if t >= mk[f'a{j}'])
    k, nom, snd, big, col = ANI[i]; ta = t - mk[f'a{i}']
    nxt = mk[f'a{i + 1}'] if i + 1 < len(ANI) else mk['fin']
    out = ease((t - (nxt - 0.45)) / 0.45)
    s = pop(ta / 0.8) * (1 - out)
    x = W / 2 + 0 * out
    critter(ctx, k, x, 1150, max(1, 270 * s), t, mouth=mC, seed=i)
    word(ctx, nom.upper(), W / 2, 560, 120, col, k=pop((t - mk[f'a{i}'] - 0.6) / 0.6) * (1 - out))
    ts = t - mk[f's{i}']
    if ts > 0:
        word(ctx, big, W / 2, 760, 170, col, k=pop(ts / 0.5) * (1 - out))
