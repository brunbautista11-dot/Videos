"""bebe-1 — Vehículos y sus ruidos (estímulo): auto, colectivo, tren, avión y barco."""
import math
from baby import *

NAME = 'bebe-1'
VEH = [  # tipo, nombre, sonido dicho, palabra grande, color palabra, escena
    ('auto', 'el auto', '¡Brum, brum!', '¡BRUM!', '#ff5c5c', 'calle'),
    ('colectivo', 'el colectivo', '¡Bip, bip!', '¡BIP BIP!', '#f29e00', 'calle'),
    ('tren', 'el tren', '¡Chucu, chucu!', '¡CHUCU!', '#3a7bff', 'vias'),
    ('avion', 'el avión', '¡Fiuuuu!', '¡FIUU!', '#2f9bff', 'cielo'),
    ('barco', 'el barco', '¡Tuuu, tuuu!', '¡TUUU!', '#ff5c99', 'mar'),
]

def build(tl):
    import baby_audio as ba
    tl.W(0.15); tl.S(ba.sfx_twinkle('G'), 0.1)
    tl.L('h1', 'A', '¡Brum, brum! ¿Qué suena?', gap=0.2)
    tl.L('h2', 'M', '¡Vamos a ver!', gap=0.3)
    sfx = [(lambda: ba.sfx_motor(1.2), 1.2), (lambda: ba.sfx_horn(2, 560), 0.7), (lambda: ba.sfx_train(1.2), 2.0), (lambda: ba.sfx_plane(1.6), 1.4), (lambda: ba.sfx_ship(), 1.3)]
    for i, (k, nom, snd, *_r) in enumerate(VEH):
        tl.W(0.5); tl.M(f'v{i}')
        tl.L(f'n{i}', 'M', f'¡Es {nom}!', gap=0.9)
        tl.L(f'd{i}', 'M', f'{nom.capitalize()} hace...', gap=0.35)
        tl.M(f's{i}', gap=0.3); tl.S(sfx[i][0](), tl.t + 0.3, 1.0)
        tl.L(f's{i}', 'MC', snd, gap=0.3 + sfx[i][1] + 0.15)
        tl.W(0.7)
    tl.W(0.6); tl.M('fin'); tl.S(ba.sfx_twinkle('D'), tl.t)
    tl.L('o1', 'M', '¡Todos hacen ruido!', gap=0.3)
    tl.L('o2', 'A', '¡Chau, chau!', gap=0.35)
    dur = tl.t + 1.8
    return dur, [(0, ba.song_bed(dur, 'G', 100, prog=(0, 4, 3, 4), lead='xylo', seed=61,
                                 melody=[(0, 1, 1), (2, 1, 1), (4, 1, 1), (4, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 2),
                                         (3, 1, 1), (3, 1, 1), (1, 1, 1), (1, 1, 1), (2, 1, 1), (1, 1, 1), (0, 1, 2)]), 1.0)]

def scene(ctx, t, kind):
    if kind in ('calle', 'vias'):
        background(ctx, t, '#9fd8ff', '#eaf8ff')
        sun(ctx, 170, 260, 85, t); cloud(ctx, 700 + 20 * math.sin(t * .2), 300, 0.9); cloud(ctx, 980, 500, 0.6)
        ctx.set_source_rgba(*rgb('#a5e58f')); ctx.arc(220, 1450, 520, math.pi, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(*rgb('#8fdc7a')); ctx.arc(900, 1500, 560, math.pi, 2 * math.pi); ctx.fill()
        ground(ctx, 1320, '#86d46f', t, wave=0)
        if kind == 'calle':
            ctx.set_source_rgba(*rgb('#8d8aa0')); ctx.rectangle(0, 1330, W, 210); ctx.fill()
            ctx.set_source_rgba(1, 1, 1, 0.9)
            for x in range(-40, W, 180): rrect(ctx, x + 40, 1425, 100, 18, 9); ctx.fill()
        else:
            ctx.set_source_rgba(*rgb('#b78b62'))
            for x in range(0, W + 60, 70): ctx.rectangle(x, 1320, 32, 60); ctx.fill()
            ctx.set_source_rgba(*rgb('#7d7a90')); ctx.rectangle(0, 1332, W, 12); ctx.fill(); ctx.rectangle(0, 1360, W, 12); ctx.fill()
        for i in range(8):   # florcitas
            x = 70 + i * 135; y = 1700 + 40 * (i % 2)
            ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#b8a1ff'][i % 3]))
            for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + 15 * math.cos(a), y + 15 * math.sin(a), 11, 0, 2 * math.pi); ctx.fill()
            ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 8, 0, 2 * math.pi); ctx.fill()
    elif kind == 'cielo':
        background(ctx, t, '#7cc8ff', '#d8f1ff')
        sun(ctx, 180, 280, 85, t)
        for i in range(5):
            x = (W + 300) - ((t * 60 + i * 290) % (W + 600)); cloud(ctx, x, 560 + 230 * (i % 3) + 80 * (i % 2), 0.7 + 0.25 * (i % 2))
        ctx.set_source_rgba(*rgb('#a5e58f')); ctx.arc(300, 2150, 700, math.pi, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(*rgb('#8fdc7a')); ctx.arc(900, 2200, 650, math.pi, 2 * math.pi); ctx.fill()
    else:
        background(ctx, t, '#8fd3ff', '#e8f8ff')
        sun(ctx, 870, 280, 85, t); cloud(ctx, 260 + 20 * math.sin(t * .2), 330, 0.9)
        water(ctx, 1260, t, '#3fb2f0')

def draw(ctx, t, cue):
    mk = cue['marks']; mA = talking(cue, t, 'A'); mC = talking(cue, t, 'MC')
    n = len(VEH)
    i = -1
    for j in range(n):
        if t >= mk[f'v{j}']: i = j
    if t >= mk['fin']: i = n
    # escena (fundido suave de 0,8 s entre escenas distintas)
    cur = VEH[min(max(i, 0), n - 1)][5] if i < n else 'calle'
    prev = VEH[i - 1][5] if 0 < i <= n else cur
    t_in = (mk[f'v{i}'] if i < n else mk['fin']) if i >= 0 else 0
    scene(ctx, t, prev if i > 0 else cur)
    if prev != cur and i > 0:
        k = ease((t - t_in + 0.4) / 0.8)
        if k > 0: ctx.push_group(); scene(ctx, t, cur); ctx.pop_group_to_source(); ctx.paint_with_alpha(k)
    if i < 0:   # intro
        critter(ctx, 'pompi', W / 2, 1150, 230, t, mouth=mA, wave=1.0)
        word(ctx, '¡BRUM!', W / 2, 620, 170, '#ff5c5c', k=pop((t - 0.4) / 0.7))
        return
    if i >= n:  # final: desfile con todos, chiquitos
        tf = t - mk['fin']
        ctx.set_source_rgba(*rgb('#7d7a90')); ctx.rectangle(0, 1712, 520, 10); ctx.fill()
        ctx.save(); ctx.rectangle(560, 0, W, H); ctx.clip(); water(ctx, 1660, t, '#3fb2f0'); ctx.restore()
        pos = [(300, 640, 'avion', 0.6), (250, 1320, 'auto', 0.7), (800, 1300, 'colectivo', 0.6), (330, 1640, 'tren', 0.5), (820, 1660, 'barco', 0.55)]
        for j, (x, y, k, sc) in enumerate(pos):
            s = sc * pop((tf - j * 0.15) / 0.7)
            if s > 0.01: vehicle(ctx, k, x, y, s, t, seed=j, mouth=mC)
        critter(ctx, 'pompi', W / 2, 960, 120, t, mouth=mA, wave=1.0)
        lo = [l for l in cue['lines'] if l['id'] == 'o2'][0]
        word(ctx, '¡CHAU!' if t > lo['start'] else '¡TODOS!', W / 2, 420, 150, '#ff6b9a', k=pop((tf - 0.3) / 0.6))
        return
    k, nom, snd, big, col, sc = VEH[i]
    ta = t - mk[f'v{i}']; nxt = mk[f'v{i + 1}'] if i + 1 < n else mk['fin']
    xin = ease(ta / 1.4); xout = ease((t - (nxt - 0.9)) / 0.9)
    y = {'calle': 1240, 'vias': 1205, 'cielo': 1100, 'mar': 1220}[sc]
    if k == 'avion':
        x = -420 + (W / 2 + 420) * xin + (W / 2 + 480) * xout; y += -60 * xout
    else:
        x = -560 + (W / 2 + 560 + (60 if k == 'tren' else 0)) * xin + (W / 2 + 640) * xout
    if k == 'barco': water(ctx, 1260, t, '#3fb2f0')
    vehicle(ctx, k, x, y, {'auto': 1.6, 'colectivo': 1.35, 'tren': 1.3, 'avion': 1.6, 'barco': 1.55}[k], t, mouth=mC, seed=i, moving=xin < 1 or xout > 0 or t > mk[f's{i}'])
    if k == 'barco':   # olita delante del casco
        ctx.save(); ctx.rectangle(0, 1330, W, H); ctx.clip(); water(ctx, 1335, t + 1, '#53bdf5'); ctx.restore()
    word(ctx, nom.split()[1].upper(), W / 2, 520, 130, col, k=pop((ta - 0.9) / 0.6) * (1 - xout))
    ts = t - mk[f's{i}']
    if ts > 0: word(ctx, big, W / 2, 740, 160, col, k=pop(ts / 0.5) * (1 - xout))
    # Pompi mira desde abajo (chiquito, sin tapar)
    if sc != 'mar': critter(ctx, 'pompi', 150, 1700, 95, t, mouth=0, seed=3)
