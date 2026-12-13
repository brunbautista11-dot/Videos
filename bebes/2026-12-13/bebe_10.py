"""bebe-10 — Dinosaurios simpáticos (estímulo): cuello largo, cuernitos (contar 1-2-3), el que camina despacito,
el de bracitos cortitos que saluda y un huevo del que sale un bebé dino. Todo tierno, nada que asuste."""
import math
from baby import *

NAME = 'bebe-10'
MIX = dict(voice_db=-16, bed_db=-25, duck=0.35)

def build(tl):
    import baby_audio as ba
    ba.VO['B'] = ('es-MX-DaliaNeural', '+4%', '+40Hz', 'dry', 1.0, 'n')    # bebé dino, vocecita finita
    tl.W(0.15); tl.S(ba.sfx_twinkle('D'), 0.1, 0.7)
    tl.L('h1', 'A', '¡Mirá! ¡Dinosaurios!', gap=0.0)
    tl.L('h2', 'L', '¡Hola, dinos!', gap=0.3)
    # 1 cuello largo
    tl.W(0.5); tl.M('d0'); tl.L('n0', 'M', '¡Un dino de cuello largo!', gap=0.7)
    tl.M('x0', gap=0.4); tl.S(ba.sfx_slide_up(0.8), tl.marks['x0']); tl.L('o0', 'MC', '¡Laaargo, largo!', gap=0.5)
    # 2 cuernitos: contar
    tl.W(0.7); tl.M('d1'); tl.L('n1', 'M', 'Este tiene cuernitos.', gap=0.7)
    tl.W(1.0); tl.L('o1', 'MC', 'Uno... dos... ¡tres!', gap=0.0, show='UNO DOS TRES')
    # 3 camina despacito
    tl.W(0.7); tl.M('d2'); tl.L('n2', 'M', 'Este camina despacito.', gap=0.7)
    tl.M('x2', gap=0.3); tl.S(ba.sfx_steps(3, 0.5), tl.marks['x2']); tl.L('o2', 'MC', '¡Pum, pum, pum!', gap=0.3)
    # 4 bracitos cortitos que saludan
    tl.W(0.7); tl.M('d3'); tl.L('n3', 'M', 'Este tiene bracitos cortitos.', gap=0.7)
    tl.L('o3', 'MC', '¡Y saluda así!', gap=0.3); tl.S(ba.sfx_boing(0.6), tl.t)
    # 5 el huevo
    tl.W(0.8); tl.M('d4'); tl.L('n4', 'M', '¿Qué hay en el huevo?', gap=0.7)
    tl.W(1.2); tl.M('cr', adv=False); tl.S(ba.sfx_crack(3), tl.t + 0.1); tl.L('o4', 'MC', '¡Crac, crac!', gap=0.15)
    tl.M('open', gap=0.4, adv=True); tl.S(ba.sfx_twinkle('G'), tl.t)
    tl.L('b1', 'M', '¡Un bebé dino!', gap=0.3)
    tl.L('b2', 'B', '¡Hola!', gap=0.3)
    tl.W(1.3); tl.M('fin')
    tl.L('f1', 'L', '¡Chau, dinos!', gap=0.1)
    tl.L('f2', 'A', '¡Chau, chau!', gap=0.3)
    dur = tl.t + 1.6
    mel = [(0, 1, 1), (4, 0, 1), (0, 1, 1), (2, 1, 1), (4, 1, 2), (2, 1, 2), (3, 1, 1), (2, 1, 1), (1, 1, 1), (6, 0, 1), (0, 1, 4)]
    return dur, [(0, ba.song_bed(dur, 'D', 92, prog=(0, 3, 0, 4), lead='xylo', comp='uke', seed=121, melody=mel, gain_lead=0.45), 1.0)]

def land(ctx, t):
    background(ctx, t, '#bfeaff', '#fff4dc', dots=['#ffffff', '#fff1b8'])
    sun(ctx, 950, 170, 62, t); cloud(ctx, 150 + 20 * math.sin(t * 0.2), 190, 0.7)
    # volcancito dormido? no: montañitas redondas y palmeras tiernas
    ctx.set_source_rgba(*rgb('#c4b5fd')); ctx.arc(200, 1250, 420, math.pi, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(*rgb('#b0a2f5')); ctx.arc(850, 1280, 380, math.pi, 2 * math.pi); ctx.fill()
    ground(ctx, 1240, '#a3e07f', t, wave=14)
    for x, y, s in ((90, 1330, 0.8), (1000, 1360, 0.9)):   # palmeritas
        ctx.set_source_rgba(*rgb('#c98a55')); ctx.set_line_width(26 * s); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
        ctx.move_to(x, y); ctx.curve_to(x + 10, y - 150 * s, x - 10, y - 250 * s, x, y - 330 * s); ctx.stroke()
        for j in range(5):
            a = math.pi + j * math.pi / 4 + 0.05 * math.sin(t + j)
            ctx.save(); ctx.translate(x + math.cos(a) * 80 * s, y - 330 * s + math.sin(a) * 40 * s); ctx.rotate(a); ctx.scale(1, 0.32)
            ctx.set_source_rgba(*rgb('#55c36a')); ctx.arc(0, 0, 95 * s, 0, 2 * math.pi); ctx.fill(); ctx.restore()

def line(cue, id): return next(l for l in cue['lines'] if l['id'] == id)

def draw(ctx, t, cue):
    mk = cue['marks']; land(ctx, t)
    mA = talking(cue, t, 'A'); mL = talking(cue, t, 'L'); mC = talking(cue, t, 'MC'); mB = talking(cue, t, 'B')
    D = ['d0', 'd1', 'd2', 'd3', 'd4', 'fin']; i = -1
    for j, d in enumerate(D):
        if t >= mk[d]: i = j
    # Pompi y Lalo miran desde abajo
    big = i < 0
    critter(ctx, 'pompi', 260 if not big else 340, 1640 if not big else 1250, 105 if not big else 210, t, mouth=mA, seed=1, wave=1.0 if big or i == 5 else 0)
    critter(ctx, 'lalo', 820 if not big else 780, 1650 if not big else 1300, 105 if not big else 160, t, mouth=mL, seed=5, wave=1.0 if big or i == 5 else 0)
    if i < 0:
        word(ctx, '¡DINOS!', W / 2, 640, 180, '#00a86b', k=pop((t - 0.3) / 0.7))
        return
    nxt = mk[D[i + 1]] if i + 1 < len(D) else cue['dur'] + 5
    a = ease((t - mk[D[i]]) / 0.7) * (1 - ease((t - (nxt - 0.55)) / 0.55)) if i < 5 else 1
    X, Y, S = 500, 1110, 1.2
    ctx.push_group()
    if i == 0:
        nk = ease((t - mk['x0']) / 1.2) * (1 - 0.0)
        dino(ctx, 'cuello', X - 30, Y + 40, S * 0.95, t, mouth=0, seed=1, neck=nk)
    elif i == 1:
        dino(ctx, 'cuernitos', X, Y, S, t, seed=2)
        o = line(cue, 'o1')
        hr = 100 * S; hx, hy = X + 215 * S, Y - 95 * S
        horns = [(hx - 0.55 * hr, hy - 1.05 * hr), (hx + 0.47 * hr, hy - 1.15 * hr), (hx + 0.22 * hr, hy - 0.12 * hr)]
        for j, (w, wa, wb) in enumerate(o['words'][:3]):
            if wa <= t < wa + 0.9: glow_ring(ctx, horns[j][0], horns[j][1], 70, t)
    elif i == 2:
        walking = mk['x2'] <= t < mk['x2'] + 1.6
        dx = 160 * ease((t - mk['x2']) / 1.6)
        dino(ctx, 'placas', X - 80 + dx, Y, S, t, seed=3, step=(t - mk['x2']) * 2 / 0.5 * 0.5 if walking else 0)
    elif i == 3:
        dino(ctx, 'rex', X - 20, Y + 20, S * 1.05, t, seed=4)
    elif i == 4:
        to = mk['open']; tc = mk['cr']
        if t < to:
            crack = ease((t - tc) / 0.9) if t >= tc else 0
            egg(ctx, W / 2, 1050, 230, t, crack=crack)
        else:
            k = ease((t - to) / 0.8)
            egg(ctx, W / 2, 1050, 230, t, open_=k)
            dino(ctx, 'bebe', W / 2 - 60, 1080 - 170 * pop((t - to) / 0.8), 0.62, t, mouth=mB, seed=6)
            # mitad de abajo del huevo por delante del bebé
            ctx.save(); ctx.rectangle(0, 1050, W, H); ctx.clip(); egg(ctx, W / 2, 1050, 230, t, open_=max(k, 0.01)); ctx.restore()
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    if i == 5:   # final: todos juntos chiquitos
        tf = t - mk['fin']
        for j, (k, x, y, s) in enumerate((('cuello', 300, 760, 0.42), ('cuernitos', 760, 800, 0.42), ('placas', 300, 1180, 0.42), ('rex', 780, 1170, 0.45), ('bebe', 540, 1380, 0.32))):
            ss = s * pop((tf - j * 0.12) / 0.6)
            if ss > 0.01: dino(ctx, k, x, y, ss, t, seed=j, mouth=mB if k == 'bebe' else 0)
        word(ctx, '¡CHAU!', W / 2, 450, 170, '#ff5ca8', k=pop((tf - 0.2) / 0.6))
        return
    # palabra grande
    W_ = [('CUELLO', '¡LARGO!', 'o0'), ('CUERNITOS', None, 'o1'), ('DESPACITO', '¡PUM!', 'o2'), ('BRACITOS', '¡HOLA!', 'o3'), ('¿HUEVO?', '¡CRAC!', 'o4')]
    w1, w2, oid = W_[i]; o = line(cue, oid); col = ['#00a86b', '#7b6cf6', '#ff8c1a', '#2f9bff', '#ff5ca8'][i]
    if i == 1 and t >= o['start']:
        n_ = sum(1 for w, wa, wb in o['words'] if t >= wa)
        wa = o['words'][max(0, n_ - 1)][1]
        word(ctx, ['1', '2', '3'][max(0, n_ - 1)], W / 2, 450, 220, col, k=pop((t - wa) / 0.4) * a)
    elif i == 4 and t >= mk['open']:
        b1 = line(cue, 'b1'); word(ctx, '¡BEBÉ!', W / 2, 450, 170, col, k=pop((t - b1['start']) / 0.5) * a)
    elif w2 and t >= o['start'] - 0.1: word(ctx, w2, W / 2, 450, 170, col, k=pop((t - o['start'] + 0.1) / 0.5) * a)
    else: word(ctx, w1, W / 2, 450, 140, col, k=pop((t - mk[D[i]] - 0.5) / 0.6) * a)
    if i == 3 and t >= o['start']:   # el dino saluda: corazoncitos suaves
        for j in range(3):
            k = ease((t - o['start'] - j * 0.25) / 0.6)
            if k > 0: shape(ctx, 'corazon', 700 + j * 90, 700 - 120 * k - j * 30, 32 * k, '#ff8fab', faced=False)
