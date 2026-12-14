"""bebe-6 — El parque (estímulo): Pompi y Lalo van al parque y juegan en la hamaca, el tobogán y el sube y baja.
Pausas de 1,2 s para que el bebé diga qué es. Movimientos lentos, sin escenario vacío entre juegos (fundidos cruzados)."""
import math
from baby import *
from baby import _fill_grad

NAME = 'bebe-6'
GY = 1330   # línea del pasto

def build(tl):
    import baby_audio as ba
    tl.S(ba.sfx_twinkle('C'), 0.05)
    tl.L('h1', 'L', '¡Vamos al parque!', gap=0.15)
    tl.L('h2', 'A', '¡Qué lindo!', gap=0.3)
    tl.M('s1', gap=0.2)
    tl.L('q1', 'M', '¿Qué es esto?', gap=0.7); tl.W(1.2)
    tl.L('n1', 'M', '¡La hamaca!', gap=0.1)
    tl.M('sw', gap=0.2)
    tl.L('a1', 'MC', 'Para adelante...', gap=0.4)
    tl.L('b1', 'MC', 'y para atrás.', gap=0.3)
    tl.L('c1', 'A', '¡Wiii!', gap=0.3); tl.S(ba.sfx_slide_up(0.6), tl.lines[-1]['start'])
    tl.L('d1', 'L', '¡Muy bien, Pompi!', gap=0.4); tl.W(0.3)
    tl.M('s2', gap=0.2)
    tl.L('q2', 'M', '¿Y esto qué es?', gap=0.8); tl.W(1.2)
    tl.L('n2', 'M', '¡El tobogán!', gap=0.1)
    tl.M('climb', gap=0.2)
    tl.L('c2', 'L', 'Subo, subo, subo...', gap=0.3); tl.S(ba.sfx_steps(4, 0.5, 0.6), tl.lines[-1]['start'])
    tl.L('u2', 'L', '¡Allá voy!', gap=0.4)
    tl.M('down', gap=0.2); tl.S(ba.sfx_slide_down(0.8), tl.t + 0.2)
    tl.L('w2', 'MC', '¡Wiii!', gap=0.5)
    tl.L('b2', 'A', '¡Bravo, Lalo!', gap=0.5); tl.W(0.3)
    tl.M('s3', gap=0.2)
    tl.L('q3', 'M', '¿Y esto?', gap=0.8); tl.W(1.2)
    tl.L('n3', 'M', '¡El sube y baja!', gap=0.1)
    tl.L('p1', 'A', '¡Arriba!', gap=0.6); tl.S(ba.sfx_grow(True, 0.6), tl.lines[-1]['start'] - 0.3)
    tl.L('p2', 'L', '¡Abajo!', gap=0.3)
    tl.L('p3', 'L', '¡Arriba!', gap=0.6); tl.S(ba.sfx_grow(True, 0.6), tl.lines[-1]['start'] - 0.3)
    tl.L('p4', 'A', '¡Abajo!', gap=0.3)
    tl.L('p5', 'MC', '¡Sube y baja!', gap=0.4); tl.W(0.4)
    tl.M('fin', gap=0.2); tl.S(ba.sfx_twinkle('G'), tl.t + 0.2)
    tl.L('o1', 'M', '¡Qué lindo el parque!', gap=0.4)
    tl.L('o2', 'L', '¡Chau, chau!', gap=0.3)
    tl.L('o3', 'A', '¡Chau!', gap=0.2)
    dur = tl.t + 1.6
    return dur, [(0, ba.song_bed(dur, 'G', 96, prog=(0, 3, 4, 0), lead='uke', comp='arp', seed=191,
                                 melody=[(0, 1, 1), (2, 1, 1), (4, 1, 2), (5, 1, 1), (4, 1, 1), (2, 1, 2),
                                         (3, 1, 1), (2, 1, 1), (1, 1, 1), (2, 1, 1), (0, 1, 4)], gain_lead=0.55), 1.0)]

def L_(cue, id): return next(l for l in cue['lines'] if l['id'] == id)

def park(ctx, t):
    background(ctx, t, '#a8e0ff', '#eafbe0', dots=['#ffffff', '#fff3a8'], seed=4)
    sun(ctx, 880, 220, 75, t)
    cloud(ctx, 200 + 20 * math.sin(t * 0.25), 230, 0.8)
    ground(ctx, GY, '#8fd97a', t, wave=10)
    tree(ctx, 70, GY + 20, 0.85, t, seed=1); tree(ctx, 1010, GY + 30, 0.8, t, '#4fb862', seed=2)
    for i in range(7):   # florcitas
        x = 80 + i * 155; y = 1780 + 50 * (i % 2)
        ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#b8a1ff'][i % 3]))
        for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + 16 * math.cos(a), y + 16 * math.sin(a), 12, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 9, 0, 2 * math.pi); ctx.fill()

def layer(ctx, a, fn):
    if a <= 0.001: return
    if a >= 0.999: fn(); return
    ctx.push_group(); fn(); ctx.pop_group_to_source(); ctx.paint_with_alpha(a)

def draw(ctx, t, cue):
    mk = cue['marks']
    park(ctx, t)
    mA, mL = talking(cue, t, 'A'), talking(cue, t, 'L')
    s1, s2, s3, fin = mk['s1'], mk['s2'], mk['s3'], mk['fin']
    X = 0.7   # duración del fundido cruzado (sin escenario vacío)
    a0 = 1 - ease((t - s1 + 0.2) / X)
    a1 = ease((t - s1 + 0.2) / X) * (1 - ease((t - s2) / X))
    a2 = ease((t - s2) / X) * (1 - ease((t - s3) / X))
    a3 = ease((t - s3) / X) * (1 - ease((t - fin) / X))
    a4 = ease((t - fin) / X)

    def intro():
        critter(ctx, 'pompi', 360, GY - 60, 180, t, mouth=mA, seed=1, wave=1.0 if t < 1.6 else 0)
        critter(ctx, 'lalo', 720, GY - 60, 180, t, mouth=mL, seed=5, wave=1.0 if t < 1.6 else 0)
    def hamaca():
        PX, PY, Lr = 540, 600, 520
        swing_frame(ctx, PX, PY, 520, GY - PY + 40)
        k = ease((t - mk['sw']) / 1.5) * (1 - ease((t - mk['s2'] + 0.8) / 1.2))
        ang = 0.4 * k * math.sin(2 * math.pi * (t - mk['sw']) / 2.8)
        sx, sy = swing_seat(ctx, PX, PY, Lr, ang)
        critter(ctx, 'pompi', sx, sy - 143, 140, t, mouth=mA, seed=1, floor=False, tilt=-ang * 0.6, squash=0, wave=0.6 * k)
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(-ang); rrect(ctx, -105, -14, 210, 34, 16); _fill_grad(ctx, rgb('#ffd23f'), -14, 20); ctx.restore()
        critter(ctx, 'lalo', 920, GY + 170, 140, t, mouth=mL, seed=5, wave=1.0 if L_(cue, 'd1')['start'] <= t <= L_(cue, 'd1')['end'] + 0.4 else 0)
    def tobogan():
        BX, BY, S = 900, GY + 10, 1.18
        slide(ctx, BX, BY, S)
        tc, tt, td = mk['climb'], L_(cue, 'u2')['start'], mk['down'] + 0.2
        r = 130
        if t < tc + 0.3: x, y = 210, GY - r + 10
        elif t < tt:
            k = ease((t - tc - 0.3) / (tt - tc - 0.5)); top = (BX - 470 * S, BY - 520 * S)
            x = 210 + (top[0] - 70 * S - 210) * k; y = (GY - r + 10) + (top[1] - 20 * S - r - (GY - r + 10)) * k - 18 * abs(math.sin(k * 10))
        elif t < td: top = (BX - 470 * S, BY - 520 * S); x, y = top[0] - 70 * S, top[1] - 20 * S - r
        else:
            k = ease((t - td) / 1.0); px, py = slide_pos(BX, BY, S, k)
            if k < 1: x, y = px, py - r * 0.85
            else: x, y = px + 20 * ease((t - td - 1.0) / 0.5), py - r * 0.85
        critter(ctx, 'lalo', x, y, r, t, mouth=mL, seed=5, floor=t > td + 1.0, wave=1.0 if L_(cue, 'u2')['start'] <= t <= L_(cue, 'u2')['end'] + 0.3 else 0)
        ws = mk['down'] + 0.2
        if ws < t < ws + 1.4:
            for j in range(5):
                ph = (t - ws) / 1.4; sparkle(ctx, x - 80 - 40 * j, y + 40 * math.sin(j), 26 * (1 - ph), 0.9 * (1 - ph))
        critter(ctx, 'pompi', 210, 1640, 150, t, mouth=mA, seed=1, wave=1.0 if L_(cue, 'b2')['start'] <= t else 0)
    def subeybaja():
        p1, p3, p5 = L_(cue, 'p1')['start'] - 0.4, L_(cue, 'p3')['start'] - 0.4, L_(cue, 'p5')['start']
        A = 0.2
        ang = A * ease((t - p1) / 0.9) - 2 * A * ease((t - p3) / 0.9)
        if t > p5: ang = -A * math.cos(math.pi * (t - p5) / 1.1)
        ang *= 1 - ease((t - mk['fin'] + 0.3) / 0.8)
        (lx, ly), (rx, ry) = seesaw(ctx, 540, 1150, 800, ang)
        critter(ctx, 'pompi', lx, ly - 155, 140, t, mouth=mA, seed=1, floor=False, squash=0, tilt=ang)
        critter(ctx, 'lalo', rx, ry - 155, 140, t, mouth=mL, seed=5, floor=False, squash=0, tilt=ang)
    def final():
        b = math.sin(t * 3)
        critter(ctx, 'pompi', 345, GY - 60 - 25 * max(0, b), 185, t, mouth=mA, seed=1, wave=1.0)
        critter(ctx, 'lalo', 735, GY - 60 - 25 * max(0, -b), 185, t, mouth=mL, seed=5, wave=1.0)
        for j in range(6):
            ph = ((t - fin) * 0.4 + j / 6) % 1
            heart(ctx, 540 + 380 * math.sin(j * 1.7 + t * 0.5), 1000 - 380 * ph, 66, a=a4 * math.sin(math.pi * ph))

    layer(ctx, a0, intro); layer(ctx, a1, hamaca); layer(ctx, a2, tobogan); layer(ctx, a3, subeybaja); layer(ctx, a4, final)

    # palabra grande (1-3 palabras)
    Y = 430
    def show(text, t0, col, size=150, t1=None):
        if t >= t0 and (t1 is None or t < t1 + 0.6):
            k = pop((t - t0) / 0.5) * (1 - ease((t - t1) / 0.5) if t1 else 1)
            word(ctx, text, W / 2, Y, size, col, k=k)
    show('¡PARQUE!', 0.15, '#2fae4f', 170, s1 + 0.2)
    show('HAMACA', L_(cue, 'n1')['start'], '#ff5ca8', 160, L_(cue, 'c1')['start'] - 0.1)
    show('¡WIII!', L_(cue, 'c1')['start'], '#f2a900', 170, s2)
    show('TOBOGÁN', L_(cue, 'n2')['start'], '#2f7bff', 160, L_(cue, 'w2')['start'] - 0.1)
    show('¡WIII!', L_(cue, 'w2')['start'], '#f2a900', 170, s3)
    show('SUBE Y BAJA', L_(cue, 'n3')['start'], '#00a6c8', 130, L_(cue, 'p1')['start'] - 0.1)
    show('¡ARRIBA!', L_(cue, 'p1')['start'], '#7b6cf6', 160, L_(cue, 'p2')['start'] - 0.1)
    show('¡ABAJO!', L_(cue, 'p2')['start'], '#ff7a45', 160, L_(cue, 'p3')['start'] - 0.1)
    show('¡ARRIBA!', L_(cue, 'p3')['start'], '#7b6cf6', 160, L_(cue, 'p4')['start'] - 0.1)
    show('¡ABAJO!', L_(cue, 'p4')['start'], '#ff7a45', 160, L_(cue, 'p5')['start'] - 0.1)
    show('¡CHAU!', fin + 0.2, '#ff5ca8', 170)
