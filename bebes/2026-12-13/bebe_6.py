"""bebe-6 — ¡Cucú... tras! (estímulo): Pompi se tapa los ojitos, Lalo se esconde atrás de un arbusto,
el perrito adentro de una caja de regalo y el patito atrás de una flor gigante. Al final, todos juntos."""
import math
from baby import *

NAME = 'bebe-6'
MIX = dict(voice_db=-16, bed_db=-24, duck=0.3)
# (quién, voz de su respuesta, respuesta, escondite)
R = [('pompi', 'A', '¡Acá estoy!', 'alitas'),
     ('lalo', 'L', '¡Acá estoy!', 'arbusto'),
     ('perrito', 'MC', '¡Guau, guau!', 'caja'),
     ('pato', 'MC', '¡Cuac, cuac!', 'flor')]
NOM = {'pompi': 'Pompi', 'lalo': 'Lalo', 'perrito': 'el perrito', 'pato': 'el patito'}

def build(tl):
    import baby_audio as ba
    tl.W(0.2); tl.S(ba.sfx_twinkle('C'), 0.1, 0.8)
    tl.L('h1', 'M', '¡Vamos a jugar!', gap=0.0)
    tl.L('h2', 'A', '¡A cucú, tras!', gap=0.25)
    for i, (k, v, resp, _) in enumerate(R):
        tl.W(1.0 if i else 0.5); tl.M(f'r{i}')
        tl.L(f'q{i}', 'M', f'¿Dónde está {NOM[k]}?', gap=0.5)
        tl.W(1.2)                                          # pausa para que los papás pregunten / el bebé busque
        tl.L(f'c{i}', 'MS', 'Cucú...', gap=0.0)
        tl.M(f't{i}', gap=0.45, adv=False)
        tl.L(f'x{i}', 'MC', '¡tras!', gap=0.45); tl.S(ba.sfx_slide_up(0.8), tl.marks[f't{i}'] - 0.05)
        tl.S(ba.sfx_twinkle('G', 0.7), tl.marks[f't{i}'] + 0.3)
        tl.L(f'a{i}', v, resp, gap=0.25)
    tl.W(0.7); tl.M('fin')
    tl.L('f1', 'M', '¡Todos juntos!', gap=0.1)
    tl.L('f2', 'MS', 'Cucú...', gap=0.3)
    tl.M('ft', gap=0.45); tl.L('f3', 'MC', '¡tras!', gap=0.45); tl.S(ba.sfx_slide_up(0.8), tl.marks['ft'] - 0.05); tl.S(ba.sfx_twinkle('C'), tl.marks['ft'] + 0.3)
    tl.L('o1', 'L', '¡Chau, chau!', gap=0.5)
    dur = tl.t + 1.6
    mel = [(4, 1, 1), (None, 1, 1), (2, 1, 1), (None, 1, 1), (4, 1, 1), (5, 1, 1), (4, 1, 2),
           (3, 1, 1), (None, 1, 1), (1, 1, 1), (None, 1, 1), (2, 1, 1), (1, 1, 1), (0, 1, 2)]
    return dur, [(0, ba.song_bed(dur, 'C', 92, prog=(0, 3, 4, 0), lead='xylo', comp='arp', seed=81, melody=mel, gain_lead=0.5), 1.0)]

def scene(ctx, t):
    background(ctx, t, '#bfe8ff', '#fff3e0', dots=['#ffffff', '#ffe0ef'])
    sun(ctx, 880, 260, 80, t); cloud(ctx, 260 + 20 * math.sin(t * 0.2), 300, 0.85)
    ctx.set_source_rgba(*rgb('#b8ec9c')); ctx.arc(250, 1650, 560, math.pi, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(*rgb('#a5e58f')); ctx.arc(880, 1700, 560, math.pi, 2 * math.pi); ctx.fill()
    ground(ctx, 1480, '#8fdc7a', t, wave=12)
    for i in range(7):
        x = 80 + i * 155; y = 1760 + 40 * (i % 2)
        ctx.set_source_rgba(*rgb(['#ff8fab', '#ffd166', '#b8a1ff'][i % 3]))
        for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + 15 * math.cos(a), y + 15 * math.sin(a), 11, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(x, y, 8, 0, 2 * math.pi); ctx.fill()

def line(cue, id): return next(l for l in cue['lines'] if l['id'] == id)

def hider(ctx, i, t, cue, x, y, sc, rev, mouth, look=0):
    """dibuja el escondite i con su personaje. rev 0..1 = cuánto se mostró (0 escondido, 1 afuera)"""
    k, v, resp, kind = R[i]
    if kind == 'alitas':
        r = 230 * sc
        critter(ctx, 'pompi', x, y, r, t, mouth=mouth, seed=1)
        # las alitas tapan los ojitos y se abren hacia los costados
        for sx in (-1, 1):
            ex = x + sx * (0.34 * r + rev * 0.75 * r); ey = y - 0.1 * r + rev * 0.35 * r
            ctx.save(); ctx.translate(ex, ey); ctx.rotate(sx * (0.5 + 0.7 * rev)); ctx.scale(0.62, 1)
            ball(ctx, 0, 0, 0.34 * r, darker(rgb('#ffd23f'), 0.06)); ctx.restore()
    elif kind == 'arbusto':
        r = 200 * sc; ly = y + 60 * sc - 330 * sc * rev
        critter(ctx, 'lalo', x, ly, r, t, mouth=mouth, seed=2, floor=False, wave=1.0 if rev > 0.9 else 0)
        bush(ctx, x, y + 260 * sc, 1.25 * sc)
    elif kind == 'caja':
        r = 170 * sc
        if rev > 0: critter(ctx, 'perrito', x, y + 120 * sc - 300 * sc * ease(rev), r, t, mouth=mouth, seed=3, floor=False)
        gift_box(ctx, x, y + 300 * sc, 1.15 * sc, lid=ease(rev * 1.4))
    elif kind == 'flor':
        r = 170 * sc; px = x - 330 * sc * ease(rev)
        critter(ctx, 'pato', x + 30 * sc - 330 * sc * ease(rev), y + 170 * sc, r, t, mouth=mouth, seed=4, color='#ffe14d', floor=rev > 0.5)
        big_flower(ctx, x + 60 * sc, y - 20 * sc, 1.05 * sc, t)

def draw(ctx, t, cue):
    mk = cue['marks']; scene(ctx, t)
    n = len(R); i = -1
    for j in range(n):
        if t >= mk[f'r{j}']: i = j
    if t >= mk['fin']: i = n
    mA = talking(cue, t, 'A'); mL = talking(cue, t, 'L'); mC = talking(cue, t, 'MC')
    if i < 0:   # intro: Pompi y Lalo saludan
        critter(ctx, 'pompi', 360, 1240, 220, t, mouth=mA, wave=1.0, seed=1)
        critter(ctx, 'lalo', 790, 1300, 170, t, mouth=mL, wave=1.0, seed=2)
        word(ctx, '¡CUCÚ!', W / 2, 640, 180, '#ff6b9a', k=pop((t - 0.3) / 0.7))
        return
    if i >= n:   # final: todos se esconden juntos y aparecen
        tf = t - mk['fin']; ft = mk['ft']
        rev = 1 - ease((tf - 0.2) / 0.8) if t < ft else ease((t - ft) / 0.6)
        mm = max(mC, mL, mA)
        pos = [(290, 860, 0.62), (790, 860, 0.62), (290, 1330, 0.62), (790, 1330, 0.62)]
        for j, (x, y, s) in enumerate(pos):
            hider(ctx, j, t, cue, x, y, s, rev, mm if t > ft else 0)
        o1 = line(cue, 'o1')
        if t < ft: word(ctx, '¡TODOS!', W / 2, 420, 150, '#7b6cf6', k=pop((tf - 0.2) / 0.6))
        else: word(ctx, '¡CHAU!' if t >= o1['start'] - 0.1 else '¡TRAS!', W / 2, 420, 170, '#ff6b9a', k=pop((t - ft) / 0.5))
        return
    k, v, resp, kind = R[i]
    ti = mk[f'r{i}']; tt = mk[f't{i}']; nxt = mk[f'r{i + 1}'] if i + 1 < n else mk['fin']
    # entra el escondite con un fundido suave; el personaje se esconde al principio y aparece en "tras"
    a = ease((t - ti) / 0.7) * (1 - ease((t - (nxt - 0.6)) / 0.6))
    rev = ease((t - tt) / 0.6) if t >= tt else (1 - ease((t - ti) / 0.5)) * 0.0
    m = {'A': mA, 'L': mL, 'MC': mC}[v] if t > tt else 0
    ctx.push_group()
    hider(ctx, i, t, cue, W / 2, 1150, 1.0, rev, m)
    ctx.pop_group_to_source(); ctx.paint_with_alpha(a)
    # palabras: CUCÚ mientras se dice, TRAS cuando aparece
    c = line(cue, f'c{i}')
    if c['start'] - 0.1 <= t < tt: word(ctx, '¡CUCÚ!', W / 2, 470, 170, '#7b6cf6', k=pop((t - c['start'] + 0.1) / 0.5))
    elif t >= tt: word(ctx, '¡TRAS!', W / 2, 470, 190, '#ff6b9a', k=pop((t - tt) / 0.5) * (1 - ease((t - (nxt - 0.6)) / 0.5)))
    else:
        q = line(cue, f'q{i}')
        if t >= q['start']: word(ctx, '¿DÓNDE?', W / 2, 470, 150, '#2f9bff', k=pop((t - q['start']) / 0.5))
    if kind == 'arbusto' and t < tt:   # se le ven las orejitas (pista)
        pass
