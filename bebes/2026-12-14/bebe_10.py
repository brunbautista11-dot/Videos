"""bebe-10 — El clima (estímulo): el sol (¡qué calorcito!), el viento (fiuuu, el barrilete vuela) y la nieve
(¡brrr! gorrito y bufanda). Cambios de cielo con fundidos lentos, pausas de 1,2 s para que el bebé responda."""
import math
from baby import *

NAME = 'bebe-10'
GY = 1470
PX, LX, CY, CR = 290, 770, GY - 175, 200

def build(tl):
    import baby_audio as ba
    tl.S(ba.sfx_twinkle('D'), 0.05)
    tl.L('h1', 'A', '¡Hola! ¿Cómo está el día?', gap=0.15)
    tl.M('s1', gap=0.1)
    tl.L('q1', 'M', '¿Qué es eso amarillo?', gap=0.6); tl.W(1.2)
    tl.L('n1', 'M', '¡El sol!', gap=0.1); tl.S(ba.sfx_twinkle('A', 0.7), tl.lines[-1]['start'])
    tl.L('a1', 'MC', '¡Qué calorcito!', gap=0.4); tl.S(ba.sfx_pop(700, 0.6), tl.lines[-1]['start'] + 0.2)
    tl.L('b1', 'L', '¡Hola, sol!', gap=0.3); tl.W(0.3)
    tl.M('s2', gap=0.2); tl.S(ba.sfx_wind(3.0, 0.8), tl.t + 0.3)
    tl.L('q2', 'M', '¿Qué se mueve?', gap=0.9); tl.W(1.2)
    tl.L('n2', 'M', '¡El viento!', gap=0.1)
    tl.L('a2', 'MC', 'Fiuuu, fiuuu...', gap=0.4); tl.S(ba.sfx_wind(2.2, 0.6), tl.lines[-1]['start'])
    tl.M('kite', gap=0.1); tl.S(ba.sfx_slide_up(0.6), tl.t + 0.2)
    tl.L('b2', 'L', '¡Mi barrilete vuela!', gap=0.4)
    tl.L('c2', 'MC', '¡Arriba, arriba!', gap=0.4); tl.W(0.4)
    tl.M('s3', gap=0.2); tl.S(ba.sfx_twinkle('F', 0.6), tl.t + 0.4)
    tl.L('q3', 'M', '¿Y esto qué es?', gap=0.9); tl.W(1.2)
    tl.L('n3', 'M', '¡La nieve!', gap=0.1)
    tl.L('a3', 'L', '¡Brrr, qué frío!', gap=0.4)
    tl.M('ropa', gap=0.1); tl.S(ba.sfx_pop(600, 0.6), tl.t + 0.2); tl.S(ba.sfx_pop(800, 0.6), tl.t + 0.6)
    tl.L('b3', 'MC', 'Gorrito y bufanda.', gap=0.4)
    tl.L('c3', 'A', '¡Qué calentito!', gap=0.4); tl.W(0.3)
    tl.M('fin', gap=0.2); tl.S(ba.sfx_twinkle('D'), tl.t + 0.2)
    tl.L('o1', 'M', 'Sol, viento y nieve.', gap=0.4)
    tl.L('o2', 'A', '¡Chau, chau!', gap=0.3)
    tl.L('o3', 'L', '¡Chau!', gap=0.2)
    dur = tl.t + 1.6
    return dur, [(0, ba.song_bed(dur, 'D', 94, prog=(0, 3, 0, 4), lead='uke', comp='arp', seed=231,
                                 melody=[(4, 1, 1), (2, 1, 1), (0, 1, 2), (1, 1, 1), (2, 1, 1), (3, 1, 2),
                                         (4, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 1), (1, 1, 4)], gain_lead=0.55), 1.0)]

def L_(cue, id): return next(l for l in cue['lines'] if l['id'] == id)

def draw(ctx, t, cue):
    mk = cue['marks']
    s1, s2, s3, fin = mk['s1'], mk['s2'], mk['s3'], mk['fin']
    kw = ease((t - s2) / 1.5) * (1 - ease((t - s3) / 1.5))          # viento
    ks = ease((t - s3) / 1.8) * (1 - ease((t - fin) / 1.8))         # nieve
    background(ctx, t, '#8fd3ff', '#fff4d6', dots=['#ffffff', '#fff3a8'], seed=2)
    if kw > 0.01: ctx.push_group(); background(ctx, t, '#a9ddff', '#eaf7ff', dots=['#ffffff'], seed=2); ctx.pop_group_to_source(); ctx.paint_with_alpha(kw)
    if ks > 0.01: ctx.push_group(); background(ctx, t, '#c9d3f2', '#f6f7ff', dots=['#ffffff'], seed=2); ctx.pop_group_to_source(); ctx.paint_with_alpha(ks)
    # sol: aparece grande al centro, en el viento se va a la esquina, en la nieve se esconde, al final vuelve
    ksun = ease((t - s1 - 0.4) / 1.4)
    corner = ease((t - s2) / 2.0)
    back = ease((t - fin) / 2.0)
    sx_, sy_, sr = 540 + 330 * corner * (1 - back), 790 - 540 * corner * (1 - back), 150 - 70 * corner * (1 - back)
    sa = ksun * (1 - ks)
    if sa > 0.01:
        ctx.push_group(); sun(ctx, sx_, sy_, sr * (0.6 + 0.4 * ksun), t); ctx.pop_group_to_source(); ctx.paint_with_alpha(sa)
    # nubes
    cloud(ctx, 170 + 120 * kw * math.sin(t * 0.6) + 15 * math.sin(t * 0.25), 250, 0.8)
    if ks > 0.01:
        for i, (x, y) in enumerate(((260, 300), (560, 240), (860, 320))):
            ctx.push_group(); cloud(ctx, x + 10 * math.sin(t * 0.3 + i), y, 1.25); ctx.pop_group_to_source(); ctx.paint_with_alpha(ks)
    # piso: verde -> blanco con nieve
    ground(ctx, GY, '#9fe08a', t, wave=10)
    if ks > 0.01: ctx.push_group(); ground(ctx, GY, '#f4f8ff', t, wave=10); ctx.pop_group_to_source(); ctx.paint_with_alpha(ks)
    tree(ctx, 990, GY + 40, 0.75, t * (1 + 3 * kw), seed=3)
    if ks > 0.01:
        ctx.set_source_rgba(1, 1, 1, ks)
        for dx, dy, r in ((-0.1, -0.53, 0.11), (0.0, -0.40, 0.07)): pass
        for dx, dy, r in ((0, -410, 120), (-90, -300, 100), (90, -310, 95)):
            ctx.save(); ctx.translate(990 + dx * 0.75, GY + 40 + dy * 0.75 - r * 0.45); ctx.scale(1, 0.35); ctx.arc(0, 0, r * 0.75, math.pi, 2 * math.pi); ctx.restore(); ctx.fill()
    # hojitas que vuelan con el viento
    if kw > 0.01:
        for i in range(9):
            ph = ((t - s2) * 0.32 + i / 9) % 1
            x = -120 + ph * (W + 240); y = 620 + (i * 97) % 520 + 60 * math.sin(ph * 6 + i)
            ctx.push_group(); leaf(ctx, x, y, 105, rot=t * 2 + i, color=['#7ed957', '#ffb84d', '#ff8f6b'][i % 3]); ctx.pop_group_to_source(); ctx.paint_with_alpha(kw * 0.95)
    # barrilete de Lalo
    mA, mL = talking(cue, t, 'A'), talking(cue, t, 'L')
    kk = ease((t - mk['kite']) / 2.0) * (1 - ease((t - s3) / 1.2))
    hand = (LX + CR * 1.02, CY + CR * 0.1)
    if kk > 0.01:
        kx, ky = hand[0] - 40 + (600 - hand[0] + 40) * kk + 25 * math.sin(t * 1.1), hand[1] - 60 + (700 - hand[1] + 60) * kk
        ctx.push_group(); kite(ctx, kx, ky, 0.55 + 0.6 * kk, t, hand=hand); ctx.pop_group_to_source(); ctx.paint_with_alpha(min(1, kk * 3))
    # copos de nieve: caen despacito
    if ks > 0.01:
        for i in range(30):
            ph = (i * 0.618) % 1; x = ((i * 0.37) % 1) * W + 30 * math.sin(t * 0.8 + i)
            y = (t * (70 + 25 * (i % 3)) + ph * 1500) % 1500 + 300
            r = 18 + 12 * (i % 3)
            ctx.set_source_rgba(1, 1, 1, 0.55 * ks); ctx.arc(x, y, r * 0.75, 0, 2 * math.pi); ctx.fill()
            snowflake(ctx, x, y, r, a=ks, color='#ffffff')
    # personajes (se inclinan un poquito con el viento)
    lean = 0.06 * kw * math.sin(t * 1.5)
    cold = ks
    shiver = 4 * cold * math.sin(t * 6) if L_(cue, 'a3')['start'] - 0.1 <= t <= L_(cue, 'a3')['end'] + 0.3 else 0
    critter(ctx, 'pompi', PX + shiver, CY, CR, t, mouth=mA, seed=1, tilt=lean if kw > 0.02 else None,
            wave=1.0 if (t < 1.8 or t >= L_(cue, 'o2')['start'] - 0.2) else 0)
    critter(ctx, 'lalo', LX - shiver, CY, CR, t, mouth=mL, seed=5, tilt=lean if kw > 0.02 else None,
            wave=1.0 if (L_(cue, 'b1')['start'] - 0.2 <= t <= L_(cue, 'b1')['end'] + 0.4 or t >= L_(cue, 'o3')['start'] - 0.2) else 0)
    if kk > 0.01: ball(ctx, hand[0], hand[1], 40, '#7cc6fe')
    # anteojos de sol (Pompi) en "¡Qué calorcito!"
    kg = pop((t - L_(cue, 'a1')['start'] - 0.2) / 0.5) * (1 - ease((t - s2 - 0.5) / 0.8))
    if kg > 0.01:
        ctx.push_group(); sunglasses(ctx, PX, CY + CR * 0.0, CR); ctx.pop_group_to_source(); ctx.paint_with_alpha(min(1, kg))
    # gorrito y bufanda en la nieve
    kr = ease((t - mk['ropa'] - 0.1) / 0.6) * (1 - ease((t - fin - 1.0) / 1.0))
    if kr > 0.01:
        for x, c1, c2, d in ((PX, '#ff7aa8', '#7cc6fe', 0.0), (LX, '#7b6cf6', '#ff9f43', 0.4)):
            k = ease((t - mk['ropa'] - 0.1 - d) / 0.6) * (1 - ease((t - fin - 1.0) / 1.0))
            if k > 0.01:
                ctx.push_group(); beanie(ctx, x, CY - 0.09 * CR + 30 * (1 - k), CR, c1); scarf(ctx, x, CY, CR, t, c2); ctx.pop_group_to_source(); ctx.paint_with_alpha(k)
    # palabra grande
    Y = 430
    def show(text, t0, col, size=160, t1=None):
        if t >= t0 and (t1 is None or t < t1 + 0.6):
            k = pop((t - t0) / 0.5) * ((1 - ease((t - t1 + 0.6) / 0.35)) if t1 else 1)
            word(ctx, text, W / 2, Y, size, col, k=k)
    show('¡HOLA!', 0.15, '#ff9800', 170, s1 + 0.6)
    show('SOL', L_(cue, 'n1')['start'], '#ff9800', 190, L_(cue, 'a1')['start'])
    show('¡CALORCITO!', L_(cue, 'a1')['start'], '#ff7a45', 140, s2 + 0.3)
    show('VIENTO', L_(cue, 'n2')['start'], '#2f9bff', 170, L_(cue, 'a2')['start'])
    show('¡FIUUU!', L_(cue, 'a2')['start'], '#2f9bff', 170, L_(cue, 'b2')['start'])
    show('BARRILETE', L_(cue, 'b2')['start'], '#ff5a5a', 150, s3 + 0.3)
    show('NIEVE', L_(cue, 'n3')['start'], '#5b7bd6', 180, L_(cue, 'a3')['start'])
    show('¡BRRR!', L_(cue, 'a3')['start'], '#7b6cf6', 170, fin + 0.3)
    show('¡CHAU!', fin + 0.4, '#ff5ca8', 170)
