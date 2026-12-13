"""bebe-4 — Nana original "Duerme, duerme" (luna, estrellitas, Lalo y Pompi se duermen). Muy suave y lenta."""
import math
from baby import *

NAME = 'bebe-4'
BPM = 72; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-17, bed_db=-25, sfx_db=-24, duck=0.2)
LYR = [  # (compás, texto, palabra)
    (1, 'Duerme, duerme, mi bebé,', None),
    (2, 'la luna te viene a ver.', 'LUNA'),
    (3, 'Las estrellitas brillan,', 'ESTRELLAS'),
    (4, 'brillan, brillan para vos.', None),
    (5, 'Lalo cierra los ojitos,', None),
    (6, 'Pompi ya se durmió.', None),
    (7, 'Duerme, duerme, mi bebé,', None),
    (8, 'buenas noches, mi amor.', 'NOCHES'),
]

def build(tl):
    import baby_audio as ba
    tl.L('h0', 'MS', 'Es hora de dormir.', at=0.3, block=False)
    for i, (k, txt, _) in enumerate(LYR):
        tl.L(f'l{i}', 'MS', txt, at=k * BAR + 0.1, block=False); tl.marks[f'l{i}'] = round(k * BAR, 3)
    tl.L('o', 'MS', 'Buenas noches... shhh.', at=9 * BAR + 0.1, block=False); tl.marks['o'] = round(9 * BAR, 3)
    for j in range(5): tl.S(ba.sfx_twinkle('F', 0.5), 3 * BAR + j * 0.8, 0.6)
    dur = 11 * BAR + 0.5
    mel = [(4, 1, 2), (2, 1, 1), (3, 1, 1), (4, 1, 2), (0, 1, 2), (1, 1, 1), (2, 1, 1), (3, 1, 1), (1, 1, 1), (0, 1, 4)]
    bed = ba.song_bed(dur, 'F', BPM, prog=(0, 3, 4, 0, 0, 3, 4, 0), lead='box', comp='arp', drums=False, seed=94, melody=mel, gain_lead=0.5)
    bed = ba.lp(bed, 6000)
    return dur, [(0, bed, 1.0)]

STARS = [(150, 520), (380, 380), (620, 300), (900, 540), (260, 760), (780, 760), (980, 300), (110, 1000), (970, 980)]

def draw(ctx, t, cue):
    mk = cue['marks']; mS = talking(cue, t, 'MS')
    night = ease(t / (BAR * 2))   # el cielo se va poniendo de noche despacito
    background(ctx, t, '#3b3f8f', '#8a7fd1', dots=['#ffffff'])
    if night < 1:
        ctx.push_group(); background(ctx, t, '#7fb2ff', '#ffc9e0'); ctx.pop_group_to_source(); ctx.paint_with_alpha(1 - night)
    # luna
    km = pop((t - mk['l1']) / 1.2) if t >= mk['l1'] else 0
    if km > 0: moon(ctx, 780, 560 - 40 * ease((t - mk['l1']) / 3), 130 * km, t)
    # estrellitas que aparecen de a una (compases 3-4)
    for j, (x, y) in enumerate(STARS):
        ts = mk['l2'] + j * 0.8
        if t >= ts: twinkle_star(ctx, x, y, 28 + 10 * (j % 3), t, seed=j) if True else None
        if t >= ts and t - ts < 1.0: sparkle(ctx, x, y, 50 * (1 - ease((t - ts))), 0.6 * (1 - ease(t - ts)))
    # nube-cama con Lalo y Pompi tapaditos
    cx, cy = W / 2, 1420
    ctx.set_source_rgba(1, 1, 1, 0.95)
    for dx, dy, r in ((-330, 40, 150), (-160, -10, 190), (40, -30, 200), (230, 0, 180), (360, 50, 140), (0, 90, 230), (-250, 110, 150), (260, 110, 150)):
        ctx.arc(cx + dx, cy + dy, r, 0, 2 * math.pi); ctx.fill()
    sleepL = t >= mk['l4'] + 1.2; sleepP = t >= mk['l5'] + 1.2
    breath = math.sin(t * 1.4)
    critter(ctx, 'lalo', cx - 170, cy - 170, 150, t, seed=5, sleep=sleepL, squash=breath * 0.6, tilt=-0.12 if sleepL else 0.0, floor=False)
    critter(ctx, 'pompi', cx + 170, cy - 165, 150, t, seed=2, sleep=sleepP, squash=breath * 0.6, tilt=0.12 if sleepP else 0.0, floor=False,
            mouth=(0.6 + 0.4 * math.sin((t - mk['l5']) * 3)) if mk['l5'] + 0.6 < t < mk['l5'] + 1.4 else 0)   # bostezo
    # mantita
    ctx.move_to(cx - 400, cy - 70)
    for x in range(-400, 401, 40): ctx.line_to(cx + x, cy - 70 + 10 * math.sin(x / 60 + t * 0.8))
    ctx.line_to(cx + 400, cy + 120); ctx.curve_to(cx + 200, cy + 170, cx - 200, cy + 170, cx - 400, cy + 120); ctx.close_path()
    g = cairo.LinearGradient(0, cy - 70, 0, cy + 160); g.add_color_stop_rgba(0, *rgb('#ffb3d1')); g.add_color_stop_rgba(1, *rgb('#f48fb8')); ctx.set_source(g); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.5)
    for k in range(7):
        x = cx - 330 + k * 110; y = cy + 20 + 25 * (k % 2); shape_path(ctx, 'corazon', x, y, 20); ctx.fill()
    # zzz suaves cuando duermen
    for who, x0, on in (('L', cx - 120, sleepL), ('P', cx + 230, sleepP)):
        if not on: continue
        for z in range(3):
            ph = ((t * 0.35) + z / 3) % 1
            ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(40 + 30 * ph)
            ctx.set_source_rgba(1, 1, 1, 0.8 * math.sin(math.pi * ph)); ctx.move_to(x0 + 70 * ph + 15 * math.sin(ph * 6), cy - 330 - 220 * ph); ctx.show_text('z')
    # palabra grande (pocas y suaves)
    idx = -1
    for i in range(len(LYR)):
        if t >= mk[f'l{i}']: idx = i
    if t < mk['l0']:
        word(ctx, 'SHHH', W / 2, 860, 130, '#7b6cf6', k=pop((t - 0.4) / 0.8))
    elif t >= mk['o']:
        word(ctx, 'SHHH', W / 2, 860, 130, '#7b6cf6', k=pop((t - mk['o']) / 0.8))
    else:
        li = idx
        while li >= 0 and LYR[li][2] is None: li -= 1
        if li >= 0 and li >= idx - 1:
            word(ctx, LYR[li][2], W / 2, 860 if LYR[li][2] != 'LUNA' else 900, 120, '#ffe27a' if li < 4 else '#ffb3d1', k=pop((t - mk[f'l{li}']) / 0.8) * (1 - ease((t - mk[f'l{li}'] - BAR * 2 + 0.6) / 0.6)), outline='#4b4a9e')
    # al final se apaga un poquito (sin llegar a negro)
    d = ease((t - (cue['dur'] - 3)) / 3)
    if d > 0: ctx.set_source_rgba(0.1, 0.1, 0.25, 0.35 * d); ctx.paint()
