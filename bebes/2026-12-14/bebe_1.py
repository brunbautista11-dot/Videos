"""bebe-1 — "Los pollitos dicen" (canción tradicional de dominio público) con música, arreglo y animación propios.
La gallina y sus pollitos (uno es Pompi): pío, hambre, frío, maíz, se duermen bajo las alas y Lalo les da los buenos días."""
import math
from baby import *

NAME = 'bebe-1'
BPM = 92; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)
LYR = [  # (compás, voz, texto, palabra grande)
    (1, 'MC', 'Los pollitos dicen', 'POLLITOS'),
    (2, 'A', '¡pío, pío, pío!', '¡PÍO!'),
    (3, 'MC', 'cuando tienen hambre,', 'HAMBRE'),
    (4, 'MC', 'cuando tienen frío.', 'FRÍO'),
    (5, 'MC', 'La gallina busca', 'GALLINA'),
    (6, 'MC', 'el maíz y el trigo,', 'MAÍZ'),
    (7, 'MC', 'les da la comida', '¡ÑAM!'),
    (8, 'MC', 'y les presta abrigo.', 'ABRIGO'),
    (9, 'MS', 'Bajo sus dos alas,', 'ALAS'),
    (10, 'MS', 'acurrucaditos,', 'SHHH'),
    (11, 'MS', 'duermen los pollitos', 'A DORMIR'),
    (12, 'MS', 'hasta el otro día.', 'ZZZ'),
    (13, 'L', '¡Buen día, pollitos!', '¡BUEN DÍA!'),
    (14, 'A', '¡Pío, pío! ¡Chau!', '¡CHAU!'),
]
COL = {'POLLITOS': '#f2a900', '¡PÍO!': '#ff8c1a', 'HAMBRE': '#ff6b6b', 'FRÍO': '#3a9bff', 'GALLINA': '#ff5c5c', 'MAÍZ': '#e8a400', '¡ÑAM!': '#ff7a45',
       'ABRIGO': '#ff5ca8', 'ALAS': '#9b7bff', 'SHHH': '#9b7bff', 'A DORMIR': '#9b7bff', 'ZZZ': '#9b7bff', '¡BUEN DÍA!': '#ff9800', '¡CHAU!': '#ff5ca8'}
NIGHT, MORNING = 9, 13

def words_with(cue, s):
    return [a for l in cue['lines'] for w, a, b in l['words'] if s in w.lower()]

def build(tl):
    import baby_audio as ba, numpy as np
    tl.L('h0', 'A', '¡Pío, pío!', at=0.2, block=False)
    for i, (k, v, txt, _) in enumerate(LYR):
        tl.L(f'l{i}', v, txt, at=k * BAR + 0.08, block=False); tl.marks[f'l{i}'] = round(k * BAR, 3)
    cue = dict(lines=tl.lines)
    for j, at in enumerate(words_with(cue, 'pío')): tl.S(ba.sfx_chirp(2, 2500 + 200 * (j % 3)), at + 0.05, 0.9)
    tl.S(ba.sfx_bubbles(4, 0.6, seed=5), 6 * BAR + 0.9)              # granitos de maíz
    tl.S(ba.sfx_twinkle('F', 0.8), NIGHT * BAR - 0.3)
    tl.S(ba.sfx_slide_up(0.7), MORNING * BAR - 0.4); tl.S(ba.sfx_twinkle('C'), MORNING * BAR + 1.2, 0.8)
    dur = 15 * BAR + 1.4
    mel = [(4, 1, 1), (4, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 2), (None, 1, 2),
           (3, 1, 1), (3, 1, 1), (2, 1, 1), (1, 1, 1), (0, 1, 2), (None, 1, 2)]
    day = ba.song_bed(dur, 'C', BPM, prog=(0, 4, 3, 4), lead='xylo', comp='uke', seed=141, melody=mel, gain_lead=0.55)
    day = ba.env_bed(day, [(0, 1), (NIGHT * BAR - 0.8, 1), (NIGHT * BAR + 0.6, 0), (MORNING * BAR - 0.8, 0), (MORNING * BAR + 0.2, 1), (dur, 1)])
    nl = (MORNING - NIGHT + 1) * BAR
    night = ba.lullaby_bed(nl, 'C', BPM / 2 * 1.0, seed=142)
    night = ba.env_bed(night, [(0, 0), (1.0, 1), (nl - 1.6, 1), (nl, 0)])
    return dur, [(0, day, 1.0), (NIGHT * BAR - 0.8, night, 0.9)]

GX, GY, GR = 300, 1170, 255                     # gallina
DAY = [(625, 1440, 92), (800, 1405, 118), (975, 1440, 92)]     # pollitos (el del medio es Pompi)
WING = [(125, 1450, 85), (300, 1490, 105), (475, 1450, 85)]
LX, LY, LR = 830, 1300, 170

def scene(ctx, t, kn):
    background(ctx, t, '#9fd8ff', '#fff6dc', dots=['#ffffff', '#fff3a8'])
    if kn > 0: ctx.push_group(); background(ctx, t, '#2b3170', '#6d5fae', dots=['#ffffff']); ctx.pop_group_to_source(); ctx.paint_with_alpha(kn)
    if kn < 1: sun(ctx, 860, 330 + 300 * kn, 95, t)
    if kn > 0:
        ctx.push_group(); moon(ctx, 230, 330, 90, t)
        for i in range(7): twinkle_star(ctx, 120 + i * 140, 200 + 90 * (i % 3), 18, t, seed=i)
        ctx.pop_group_to_source(); ctx.paint_with_alpha(kn)
    cloud(ctx, 600 + 25 * math.sin(t * 0.2), 290, 0.8, 0.9 * (1 - kn))
    # granero (sencillo, atrás)
    ctx.set_source_rgba(*mix(rgb('#ff8a80'), rgb('#7a5a8e'), kn * 0.6)); rrect(ctx, 760, 1050, 300, 330, 30); ctx.fill()
    ctx.move_to(740, 1070); ctx.line_to(910, 930); ctx.line_to(1080, 1070); ctx.close_path(); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.9); rrect(ctx, 860, 1220, 100, 160, 20); ctx.fill()
    gc = mix(rgb('#9fe08a'), rgb('#5c8a7a'), kn); ground(ctx, 1380, '#%02x%02x%02x' % tuple(int(255 * v) for v in gc[:3]), t, wave=10)
    for i in range(6):
        x = 90 + i * 180; y = 1780 + 40 * (i % 2)
        ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#b8a1ff'][i % 3]))
        for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + 15 * math.cos(a), y + 15 * math.sin(a), 11, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 8, 0, 2 * math.pi); ctx.fill()

def draw(ctx, t, cue):
    mk = cue['marks']
    tn, tm = mk[f'l{NIGHT - 1}'], mk[f'l{MORNING - 1}']
    kn = ease((t - tn + 0.6) / 2.2) * (1 - ease((t - tm + 0.6) / 2.0))
    scene(ctx, t, kn)
    idx = -1
    for i in range(len(LYR)):
        if t >= mk[f'l{i}']: idx = i
    beat = math.sin((t / BEAT) % 1 * 2 * math.pi)
    PIO = words_with(cue, 'pío')
    pio_open = max([0.0] + [math.sin(math.pi * clamp((t - a) / 0.35)) for a in PIO if a <= t <= a + 0.35])
    sleeping = mk['l10'] - 0.3 <= t < tm + 0.2
    # maíz en el piso (bar 6-8): cae suave delante de los pollitos
    tc = mk['l5'] + 0.9
    if tc <= t < mk['l8'] + 1:
        a = 1 - ease((t - mk['l7']) / 1.0)
        for i in range(9):
            x = 600 + i * 45 + 10 * math.sin(i * 3); y = 1525 + 12 * (i % 3)
            yy = y - 260 * (1 - ease((t - tc - i * 0.08) / 0.6))
            if t > tc + i * 0.08 and a > 0: ctx.push_group(); corn(ctx, x, yy, 13); ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    # gallina: picotea en "busca" y "maíz"
    peck = 0.0
    if mk['l4'] + 0.3 <= t < mk['l6']: peck = 0.18 * max(0, math.sin((t - mk['l4']) * 3.5))
    critter(ctx, 'gallina', GX, GY, GR, t, seed=2, tilt=peck if peck else None, sleep=sleeping, wave=0.6 if idx == 7 else 0)
    # pollitos: van bajo las alas al "abrigo" y vuelven a la mañana
    kw = ease((t - mk['l7'] - 0.4) / 2.2)
    mA = talking(cue, t, 'A')
    for i in range(3):
        (x0, y0, r0), (x1, y1, r1) = DAY[i], WING[i]
        x = x0 + (x1 - x0) * kw; y = y0 + (y1 - y0) * kw; r = r0 + (r1 - r0) * kw
        tilt = None
        if idx == 3: tilt = 0.06 * math.sin(t * 9 + i)                     # frío: tiritan suave
        if idx == 6: tilt = 0.25 * max(0, math.sin((t - mk['l6']) * 4 + i))  # comen: picotean
        hop = 0
        if idx == 1: hop = 30 * max(0, math.sin((t - mk['l1']) * 5 + i))
        kind = 'pompi' if i == 1 else 'pollito'
        m = mA if i == 1 else (pio_open * 0.9 if not sleeping else 0)
        if i == 1 and pio_open > 0: m = max(m, pio_open)
        critter(ctx, kind, x, y - hop, r, t, mouth=m, seed=4 + i, tilt=tilt, sleep=sleeping, wave=1.0 if (i == 1 and idx >= 13) else 0)
        if idx == 3:   # bufandita no: copos suaves
            pass
    if idx == 3:
        k = win(t, mk['l3'], mk['l4'] - 0.5, 0.6, 0.6)
        for i in range(12):
            x = 540 + (i * 97) % 500; y = 900 + ((t * 70 + i * 83) % 420)
            snowflake(ctx, x, y, 26, 0.9 * k, '#7fc0ff')
    # zzz
    if sleeping:
        for j in range(3):
            ph = ((t * 0.35) + j / 3) % 1
            ctx.save(); ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(40 + 30 * ph)
            ctx.set_source_rgba(1, 1, 1, 0.9 * math.sin(math.pi * ph)); ctx.move_to(GX + 170 + 80 * ph, GY - 250 - 200 * ph); ctx.show_text('z'); ctx.restore()
    # Lalo llega a la mañana desde el costado
    if t > tm - 1.0:
        kl = ease((t - tm + 1.0) / 1.4)
        critter(ctx, 'lalo', LX + 400 * (1 - kl), LY, LR, t, mouth=talking(cue, t, 'L'), seed=7, squash=beat, wave=1.0 if t > tm + 0.3 else 0)
    # palabra grande
    if idx < 0: word(ctx, '¡PÍO!', W / 2, 640, 170, '#ff8c1a', k=pop((t - 0.3) / 0.6))
    else:
        w = LYR[idx][2 + 1]
        kk = pop((t - mk[f'l{idx}']) / 0.5)
        if w == '¡PÍO!':
            tp = next((p for p in PIO if p >= mk[f'l{idx}']), mk[f'l{idx}']); kk = pop((t - tp) / 0.4) if t >= tp else 0
        word(ctx, w, W / 2, 640, 150 if len(w) > 6 else 170, COL[w], k=kk, outline='#ffffff')
