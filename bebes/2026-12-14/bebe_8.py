"""bebe-8 — Bichitos del jardín (estímulo): mariposa, abejita, vaquita de San Antonio y caracol, todos tiernos.
Pausas de 1,2 s para que el bebé adivine. El bichito nuevo entra mientras el anterior se va (nunca queda vacío)
y al final vuelven todos juntos."""
import math
from baby import *

NAME = 'bebe-8'
GY = 1400

def build(tl):
    import baby_audio as ba
    tl.S(ba.sfx_twinkle('F'), 0.05)
    tl.L('h1', 'A', '¡Vamos al jardín!', gap=0.15)
    tl.L('h2', 'L', '¿Quién vive acá?', gap=0.3)
    tl.M('s1', gap=0.1)
    tl.L('q1', 'M', '¿Quién vuela?', gap=0.6); tl.W(1.2)
    tl.L('n1', 'M', '¡La mariposa!', gap=0.1)
    tl.L('a1', 'MC', 'Vuela, vuela, mariposa.', gap=0.4)
    tl.L('b1', 'L', '¡Hola, mariposa!', gap=0.3); tl.W(0.2)
    tl.M('s2', gap=0.2)
    tl.S(ba.sfx_buzz(1.2, 0.7), tl.t + 0.5)
    tl.L('q2', 'M', '¿Quién hace zum, zum?', gap=0.8); tl.W(1.2)
    tl.L('n2', 'M', '¡La abejita!', gap=0.1)
    tl.L('a2', 'MC', '¡Zum, zum, zum!', gap=0.4); tl.S(ba.sfx_buzz(1.0, 0.6), tl.lines[-1]['start'])
    tl.L('b2', 'A', '¡Hola, abejita!', gap=0.3); tl.W(0.2)
    tl.M('s3', gap=0.2)
    tl.L('q3', 'M', '¿Quién es rojita con puntitos?', gap=0.8); tl.W(1.2)
    tl.L('n3', 'M', '¡La vaquita de San Antonio!', gap=0.1)
    tl.L('a3', 'MC', 'Abre las alitas...', gap=0.4); tl.S(ba.sfx_twinkle('C', 0.6), tl.lines[-1]['start'] + 0.4)
    tl.L('b3', 'MC', '¡y vuela!', gap=0.3); tl.S(ba.sfx_slide_up(0.6), tl.lines[-1]['start'])
    tl.M('s4', gap=0.4)
    tl.L('q4', 'M', '¿Quién va despacito?', gap=0.8); tl.W(1.2)
    tl.L('n4', 'M', '¡El caracol!', gap=0.1)
    tl.L('a4', 'MS', 'Despacito, despacito...', gap=0.4)
    tl.L('b4', 'L', '¡Qué lindo, caracol!', gap=0.3); tl.W(0.2)
    tl.M('fin', gap=0.2); tl.S(ba.sfx_twinkle('A'), tl.t + 0.2)
    tl.L('o1', 'M', '¡Chau, bichitos!', gap=0.5)
    tl.L('o2', 'L', '¡Chau, chau!', gap=0.3)
    tl.L('o3', 'A', '¡Chau!', gap=0.2)
    dur = tl.t + 1.6
    return dur, [(0, ba.song_bed(dur, 'F', 92, prog=(0, 5, 3, 4), lead='bell', comp='uke', seed=211,
                                 melody=[(2, 1, 1), (4, 1, 1), (5, 1, 2), (4, 1, 1), (2, 1, 1), (0, 1, 2),
                                         (1, 1, 1), (2, 1, 1), (3, 1, 1), (2, 1, 1), (1, 1, 4)], gain_lead=0.55), 1.0)]

def L_(cue, id): return next(l for l in cue['lines'] if l['id'] == id)

def path(t, t_in, t_out, p_from, p_mid, p_to, din=2.0, dout=2.0, wob=0.0):
    """entra de p_from a p_mid en [t_in, t_in+din], sale a p_to desde t_out. Devuelve (x, y, visible)"""
    if t < t_in: return p_from[0], p_from[1], False
    k = ease((t - t_in) / din); x = p_from[0] + (p_mid[0] - p_from[0]) * k; y = p_from[1] + (p_mid[1] - p_from[1]) * k - wob * math.sin(math.pi * k)
    if t_out is not None and t > t_out:
        q = ease((t - t_out) / dout); x = x + (p_to[0] - x) * q; y = y + (p_to[1] - y) * q - wob * 0.6 * math.sin(math.pi * q)
        if q >= 1: return x, y, False
    return x, y, True

def draw(ctx, t, cue):
    mk = cue['marks']
    background(ctx, t, '#b9ecff', '#f1fbe2', dots=['#ffffff', '#fff3a8'], seed=8)
    sun(ctx, 880, 200, 70, t)
    ground(ctx, GY, '#8fd97a', t, wave=10)
    big_flower(ctx, 110, 1080, 0.42, t, '#ff9ad5'); big_flower(ctx, 975, 1030, 0.46, t, '#b8a1ff', '#ffe066')
    for i in range(7):
        x = 80 + i * 155; y = 1800 + 50 * (i % 2)
        ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#b8a1ff'][i % 3]))
        for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + 16 * math.cos(a), y + 16 * math.sin(a), 12, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 9, 0, 2 * math.pi); ctx.fill()
    mA, mL = talking(cue, t, 'A'), talking(cue, t, 'L')
    s1, s2, s3, s4, fin = mk['s1'], mk['s2'], mk['s3'], mk['s4'], mk['fin']
    # hoja grande de la vaquita (aparece con ella y se va al final)
    kl = win(t, s3 - 0.2, s4 + 0.6, 0.8, 1.0)
    if kl > 0:
        ctx.push_group(); leaf(ctx, 540, 1330, 520, rot=0.0, color='#55c36a'); ctx.pop_group_to_source(); ctx.paint_with_alpha(kl)
    fly = t >= fin
    F = lambda a, b: (a, b)
    # mariposa
    if not fly: x, y, v = path(t, s1, s2, (-250, 700), (540, 960), (-300, 480), din=2.4, wob=120)
    else: x, y, v = path(t, fin, None, (-250, 700), (300, 820), None, din=2.0, wob=80)
    if v: butterfly(ctx, x, y + 25 * math.sin(t * 1.4), 200 if not fly else 150, t, seed=1, mouth=0)
    # abejita
    if not fly: x, y, v = path(t, s2, s3, (1350, 800), (540, 980), (-300, 700), din=2.2, wob=90)
    else: x, y, v = path(t, fin, None, (1350, 760), (790, 840), None, din=2.0, wob=60)
    if v: bee(ctx, x, y + 20 * math.sin(t * 2.0), 160 if not fly else 125, t, seed=2, d=-1 if (not fly and t < s3) or fly else 1)
    # vaquita: camina por la hoja; abre las alitas y vuela
    ta, tb = L_(cue, 'a3')['start'], L_(cue, 'b3')['start']
    if not fly:
        x, y, v = path(t, s3 - 0.2, tb, (540, 1560), (540, 1090), (1250, 500), din=2.4, dout=2.2, wob=0)
        op = ease((t - ta - 0.2) / 0.8)
    else:
        x, y, v = path(t, fin, None, (540, -200), (540, 1050), None, din=2.2); op = 0.6 + 0.4 * math.sin(t * 2.5); v = True
    if v:
        if not fly and t < s3 + 2.4:   # sube desde atrás de la hoja (recorte)
            ctx.save(); ctx.rectangle(0, 0, W, 1330); ctx.clip()
        ladybug(ctx, x, y, 150 if not fly else 120, t, seed=3, open_=op)
        if not fly and t < s3 + 2.4: ctx.restore()
    # caracol (va despacito por el pasto y se queda)
    x, y, v = path(t, s4 - 0.2, None, (1250, GY + 120), (560, GY + 120), None, din=5.0)
    if v:
        if fly: x = x - 0 * ease((t - fin) / 1.5)
        snail(ctx, x, y, 165, t, seed=4, d=-1)
    # Pompi y Lalo miran (abajo, a los costados)
    critter(ctx, 'pompi', 175, 1660, 140, t, mouth=mA, seed=1, wave=1.0 if (t < 1.5 or t >= L_(cue, 'b2')['start'] - 0.2 and t < L_(cue, 'b2')['end'] + 0.4 or t >= L_(cue, 'o2')['start']) else 0)
    critter(ctx, 'lalo', 905, 1660, 140, t, mouth=mL, seed=5, wave=1.0 if (L_(cue, 'b1')['start'] - 0.2 <= t < L_(cue, 'b1')['end'] + 0.4 or t >= L_(cue, 'o1')['start']) else 0)
    # palabra grande
    Y = 430
    def show(text, t0, col, size=150, t1=None):
        if t >= t0 and (t1 is None or t < t1 + 0.6):
            k = pop((t - t0) / 0.5) * ((1 - ease((t - t1 + 0.6) / 0.35)) if t1 else 1)
            word(ctx, text, W / 2, Y, size, col, k=k)
    show('¡JARDÍN!', 0.15, '#2fae4f', 170, s1 + 0.3)
    show('MARIPOSA', L_(cue, 'n1')['start'], '#ff5ca8', 150, s2)
    show('ABEJITA', L_(cue, 'n2')['start'], '#f2a900', 160, L_(cue, 'a2')['start'] - 0.1)
    show('¡ZUM, ZUM!', L_(cue, 'a2')['start'], '#f2a900', 150, s3)
    show('VAQUITA', L_(cue, 'n3')['start'], '#ff4d4d', 160, s4)
    show('CARACOL', L_(cue, 'n4')['start'], '#ff9800', 160, fin)
    show('¡CHAU!', fin + 0.2, '#ff5ca8', 170)
