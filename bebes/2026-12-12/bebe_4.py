"""bebe-4 — Las formas (círculo, cuadrado, triángulo, estrella, corazón) con carita."""
import math
from baby import *

NAME = 'bebe-4'
SH = [('circulo', 'CÍRCULO', '¡Un círculo!', 'Redondo, redondo.', '#ff9f43'),
      ('cuadrado', 'CUADRADO', '¡Un cuadrado!', 'Cuadradito, cuadradito.', '#4d96ff'),
      ('triangulo', 'TRIÁNGULO', '¡Un triángulo!', 'Pico, pico, pico.', '#3ccf6e'),
      ('estrella', 'ESTRELLA', '¡Una estrella!', 'Brilla, brilla.', '#ffc93c'),
      ('corazon', 'CORAZÓN', '¡Un corazón!', '¡Te quiero mucho!', '#ff5c8a')]
BGS = ['#ffe8d6', '#dbeaff', '#dcf8e6', '#fff4cc', '#ffe0ec']

def build(tl):
    import baby_audio as ba
    tl.W(0.5); tl.S(ba.sfx_twinkle('D'), 0.4)
    tl.L('h1', 'M', '¡Hola! ¡Vamos a ver formas!', gap=0.3)
    for i, (_, _, a, b, _) in enumerate(SH):
        tl.W(0.4); tl.M(f's{i}'); tl.S(ba.sfx_boing(), tl.t + 0.3)
        tl.L(f'a{i}', 'M', a, gap=0.9)
        tl.L(f'b{i}', 'A', b, gap=0.45)
        tl.L(f'c{i}', 'M', a, gap=0.45)
    tl.W(0.5); tl.M('fin'); tl.S(ba.sfx_twinkle('A'), tl.t)
    tl.L('o1', 'M', '¡Muy bien, bebé!', gap=0.3)
    tl.L('o2', 'A', '¡Chau, chau!', gap=0.35)
    dur = tl.t + 2.0
    return dur, [(0, ba.song_bed(dur, 'D', 92, prog=(0, 5, 3, 4), lead='xylo', comp='arp', seed=41,
                                 melody=[(2, 1, 1), (4, 1, 1), (4, 1, 2), (3, 1, 1), (1, 1, 1), (1, 1, 2), (0, 1, 1), (2, 1, 1), (4, 1, 1), (7, 1, 1), (4, 1, 4)]), 1.0)]

def draw(ctx, t, cue):
    mk = cue['marks']; n = len(SH)
    cur = -1
    for i in range(n):
        if t >= mk[f's{i}'] - 0.2: cur = i
    fin = t >= mk['fin'] - 0.2
    top = BGS[cur] if 0 <= cur and not fin else '#e6f4ff'
    background(ctx, t, '#ffffff', top)
    if cur >= 0 and not fin:
        a = ease((t - mk[f's{cur}'] + 0.2) / 1.0)
        prev = BGS[cur - 1] if cur > 0 else '#e6f4ff'
        if a < 1:
            ctx.push_group(); background(ctx, t, '#ffffff', prev); ctx.pop_group_to_source(); ctx.paint_with_alpha(1 - a)
    ground(ctx, 1680, '#b7e4c7', t, wave=10)
    mA = talking(cue, t, 'A')
    if cur < 0:
        for i, (k, _, _, _, c) in enumerate(SH):
            x = 150 + i * 195; y = 1100 + 30 * math.sin(t * 1.5 + i)
            shape(ctx, k, x, y, 75 * pop((t - 0.5 - i * 0.25) / 0.6), c, t, seed=i)
        word(ctx, '¡FORMAS!', W / 2, 650, 170, '#7b61ff', k=pop((t - 0.6) / 0.7))
        return
    if fin:
        tf = t - mk['fin']
        for i, (k, _, _, _, c) in enumerate(SH):
            x = 150 + i * 195; y = 1150 + 40 * math.sin(t * 2 + i)
            shape(ctx, k, x, y, 80, c, t, seed=i, mouth=mA)
        word(ctx, '¡CHAU!' if t > cue['lines'][-1]['start'] else '¡MUY BIEN!', W / 2, 700, 150, '#ff6b9a', k=pop((tf - 0.2) / 0.6))
        return
    k, big, a, b, c = SH[cur]; ts = t - mk[f's{cur}']
    nxt = mk[f's{cur + 1}'] if cur + 1 < n else mk['fin']
    out = ease((t - (nxt - 0.5)) / 0.5)
    x = W / 2 + (1 - ease(ts / 1.0)) * 700 - out * 700      # entra rodando suave desde la derecha
    rot = (1 - ease(ts / 1.0)) * 1.2 - out * 1.2 if k == 'circulo' else 0.05 * math.sin(t * 1.4)
    y = 1080 + 15 * math.sin(t * 1.8)
    shadow(ctx, x, 1390, 260 * (1 - 0.3 * out))
    shape(ctx, k, x, y, 270, c, t, seed=cur, mouth=mA, rot=rot)
    word(ctx, big, W / 2, 470, 150, c if k != 'estrella' else '#f0a000', k=pop((t - cue['lines'][[l['id'] for l in cue['lines']].index(f'a{cur}')]['start']) / 0.5) * (1 - out))
    if k in ('estrella', 'corazon') and ts > 1.5:
        for j in range(5):
            ang = j * 2 * math.pi / 5 + t * 0.5
            sparkle(ctx, x + 380 * math.cos(ang), y + 380 * math.sin(ang), 24, a=0.8 * (1 - out))
