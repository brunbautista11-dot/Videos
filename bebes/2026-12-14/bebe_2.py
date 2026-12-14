"""bebe-2 — Animales del mar (estímulo): pececito, pulpo, tortuga, cangrejo y ballena, con sus sonidos.
Pompi y Lalo miran desde el fondo con cascos-burbuja. Los animales entran nadando mientras el anterior se va (sin escenario vacío)."""
import math
from baby import *

NAME = 'bebe-2'
AN = ['pez', 'pulpo', 'tortuga', 'cangrejo', 'ballena']
WORDS = {'pez': ('¡GLU GLU!', '#ff8c1a'), 'pulpo': ('PULPO', '#a259ff'), 'tortuga': ('TORTUGA', '#21a650'),
         'cangrejo': ('¡CLIC CLAC!', '#ff4d4d'), 'ballena': ('BALLENA', '#2f6bff')}

def build(tl):
    import baby_audio as ba
    tl.S(ba.sfx_bubbles(5, 0.7), 0.1)
    tl.L('h1', 'A', '¡Vamos al mar!', gap=0.15)
    tl.L('h2', 'L', '¡Glu, glu!', gap=0.25)
    # pez
    tl.M('a0', gap=0.2); tl.L('n0', 'M', '¡Un pececito!', gap=0.9)
    tl.L('d0', 'M', 'El pez hace...', gap=0.3); tl.S(ba.sfx_glug(3), tl.t + 0.3)
    tl.L('s0', 'MC', '¡Glu, glu!', gap=1.3); tl.W(0.4)
    # pulpo (pausa para que respondan)
    tl.M('a1', gap=0.2); tl.L('q1', 'M', '¿Quién es?', gap=0.9); tl.W(1.2)
    tl.L('n1', 'M', '¡El pulpo!', gap=0.1)
    tl.M('dance', gap=0.3); tl.S(ba.sfx_xylo_run('F'), tl.t + 0.3, 0.8)
    tl.L('s1', 'L', '¡A bailar, pulpo!', gap=0.3); tl.W(0.9)
    # tortuga
    tl.M('a2', gap=0.2); tl.L('n2', 'M', '¡La tortuga!', gap=0.9)
    tl.L('s2', 'MS', 'Nada despacito, despacito.', gap=0.3); tl.W(0.4)
    # cangrejo
    tl.M('a3', gap=0.2); tl.L('n3', 'M', '¡El cangrejo!', gap=0.9)
    tl.L('d3', 'M', 'Hace...', gap=0.3); tl.M('clic', gap=0.3); tl.S(ba.sfx_click(2), tl.t + 0.3)
    tl.L('s3', 'MC', '¡Clic, clac!', gap=1.0); tl.S(ba.sfx_click(2, 0.8), tl.t - 0.1); tl.W(0.4)
    # ballena (pausa)
    tl.M('a4', gap=0.2); tl.L('q4', 'M', '¿Quién es tan grande?', gap=1.0); tl.W(1.2)
    tl.L('n4', 'M', '¡La ballena!', gap=0.1)
    tl.M('spout', gap=0.3); tl.S(ba.sfx_whoosh(1.4), tl.t + 0.3)
    tl.L('s4', 'A', '¡Fuuu! ¡Agua!', gap=0.6); tl.W(0.6)
    tl.M('fin', gap=0.2); tl.S(ba.sfx_twinkle('F'), tl.t + 0.2)
    tl.L('o1', 'M', '¡Chau, amigos del mar!', gap=0.4)
    tl.L('o2', 'L', '¡Chau, chau!', gap=0.3)
    dur = tl.t + 1.6
    return dur, [(0, ba.song_bed(dur, 'F', 96, prog=(0, 3, 4, 0), lead='bell', comp='arp', seed=151,
                                 melody=[(4, 1, 1), (2, 1, 1), (4, 1, 1), (5, 1, 1), (4, 1, 2), (2, 1, 2),
                                         (3, 1, 1), (1, 1, 1), (3, 1, 1), (4, 1, 1), (2, 1, 4)], gain_lead=0.55), 1.0)]

PX, LX, CY = 215, 865, 1500   # Pompi, Lalo (con cascos-burbuja)

def sea(ctx, t):
    background(ctx, t, '#86dcff', '#2b8fe0', dots=['#ffffff', '#c9f1ff'], seed=3)
    for i in range(4):   # rayos de luz suaves
        x = 150 + i * 260 + 40 * math.sin(t * 0.3 + i)
        ctx.move_to(x - 40, 0); ctx.line_to(x + 40, 0); ctx.line_to(x + 160, 1300); ctx.line_to(x + 20, 1300); ctx.close_path()
        ctx.set_source_rgba(1, 1, 1, 0.07); ctx.fill()
    for x, h, c, s in ((60, 420, '#3ccf8e', 0), (150, 300, '#2fbf7a', 1), (960, 460, '#3ccf8e', 2), (1040, 320, '#2fbf7a', 3), (560, 200, '#5ad89c', 4)):
        seaweed(ctx, x, 1640, h, t, c, seed=s)
    ctx.save(); ctx.translate(540, 1500); ctx.scale(1.6, 1); ball(ctx, 0, 0, 200, rgb('#b9a89a')); ctx.restore()   # roca del cangrejo
    ctx.set_source_rgba(*rgb('#9fd8a0')); ctx.arc(470, 1340, 26, 0, 2 * math.pi); ctx.fill(); ctx.arc(640, 1330, 18, 0, 2 * math.pi); ctx.fill()
    ground(ctx, 1600, '#ffe2a8', t, wave=10)
    for x, y, c in ((120, 1780, '#ff9ec4'), (460, 1820, '#ffc46b'), (700, 1760, '#b8a1ff'), (980, 1830, '#ff9ec4')):
        ctx.set_source_rgba(*rgb(c)); ctx.arc(x, y, 28, math.pi, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(4)
        for k in (-1, 0, 1): ctx.move_to(x, y); ctx.line_to(x + k * 18, y - 24); ctx.stroke()

def path_x(t, a, b, w=760):
    """entra nadando desde la derecha en a; sale por la izquierda en b (se solapa con el siguiente)"""
    return 540 + w * (1 - ease((t - a) / 1.6)) - w * ease((t - b) / 1.8)

def draw(ctx, t, cue):
    mk = cue['marks']; sea(ctx, t)
    A = [mk[f'a{i}'] for i in range(5)] + [mk['fin']]
    mM = talking(cue, t, 'M') + talking(cue, t, 'MC') + talking(cue, t, 'MS')
    cur = -1
    for i in range(5):
        if t >= A[i]: cur = i
    if t >= A[5]: cur = 5
    # animales grandes, de a uno
    for i, k in enumerate(AN):
        a, b = A[i], A[i + 1]
        if t < a or t > b + 1.9: continue
        x = path_x(t, a, b); y = 1000 + 25 * math.sin(t * 1.4 + i)
        m = mM if cur == i else 0
        if k == 'pez': fish(ctx, x, y, 200, t, '#ff9f43', mouth=m, seed=1, d=-1)
        elif k == 'pulpo':
            dn = win(t, mk['dance'] + 0.2, mk['a2'] - 0.4, 0.4, 0.6)
            octopus(ctx, x, y - 90 + 40 * dn * math.sin(t * 6), 210, t, mouth=m, seed=2, dance=dn)
        elif k == 'tortuga': turtle(ctx, x - 60, y, 190, t, mouth=m, seed=3, d=-1)
        elif k == 'cangrejo':
            cl = 0.5 + 0.5 * math.sin((t - mk['clic']) * 10) if mk['clic'] <= t < mk['a4'] else 0.3
            crab(ctx, x, 1170, 175, t, mouth=m, seed=4, claw=cl)
        else:
            sp = t - mk['spout'] - 0.3 if t > mk['spout'] + 0.3 else -1
            whale(ctx, x + 60, y + 10, 240, t, mouth=m, seed=5, spout=sp, d=-1)
    # final: todos juntitos, chiquitos
    if cur == 5:
        k = ease((t - A[5] - 0.6) / 1.0)
        if k > 0:
            ctx.push_group()
            fish(ctx, 250, 760 + 15 * math.sin(t * 2), 95, t, '#ff9f43', seed=1, d=1)
            octopus(ctx, 830, 720 + 15 * math.sin(t * 2 + 1), 95, t, seed=2, dance=0.5)
            turtle(ctx, 280, 1130, 90, t, seed=3, d=1)
            crab(ctx, 540, 1330, 95, t, seed=4, claw=0.5 + 0.5 * math.sin(t * 4))
            ctx.pop_group_to_source(); ctx.paint_with_alpha(k)
    # Pompi y Lalo con cascos-burbuja
    jump = 0
    if mk['spout'] + 0.4 <= t < mk['spout'] + 2.0: jump = 60 * abs(math.sin((t - mk['spout'] - 0.4) * 4))
    dl = win(t, mk['dance'] + 0.2, mk['a2'] - 0.4, 0.4, 0.6)
    for (x, kind, spk, sd) in ((PX, 'pompi', 'A', 7), (LX, 'lalo', 'L', 8)):
        yy = CY - jump - (40 * dl * abs(math.sin(t * 5)) if kind == 'lalo' else 0)
        wv = 1.0 if (t < mk['a0'] or t > mk['fin']) else 0
        critter(ctx, kind, x, yy, 120, t, mouth=talking(cue, t, spk), seed=sd, wave=wv, tilt=(0.15 * dl * math.sin(t * 5) if kind == 'lalo' else None))
        bubble_helmet(ctx, x, yy - 10, 165)
        for j in range(3):   # burbujitas que suben del casco
            ph = (t * 0.45 + j / 3 + sd * 0.1) % 1
            bubble(ctx, x + 60 + 20 * math.sin(t * 2 + j), yy - 180 - 420 * ph, 14 + 8 * j, t, seed=j, a=0.8 * math.sin(math.pi * ph))
    # palabra grande
    if cur < 0: word(ctx, '¡AL MAR!', W / 2, 520, 170, '#ff5ca8', k=pop((t - 0.2) / 0.6))
    elif cur < 5:
        kname = AN[cur]; w, c = WORDS[kname]
        q = cue_line(cue, f'q{cur}')
        if q and t < next(l['start'] for l in cue['lines'] if l['id'] == f'n{cur}') - 0.05: w, c = '¿?', '#7b6cf6'; ts = q['start']
        elif kname in ('pez', 'cangrejo'): ts = next(l['start'] for l in cue['lines'] if l['id'] == f's{cur}')
        else: ts = next(l['start'] for l in cue['lines'] if l['id'] == f'n{cur}')
        if kname == 'ballena' and t >= mk['spout'] + 0.3: w, ts = '¡FUUU!', mk['spout'] + 0.3
        if t >= ts - 0.1: word(ctx, w, W / 2, 520, 165, c, k=pop((t - ts + 0.1) / 0.5))
    else: word(ctx, '¡CHAU!', W / 2, 520, 175, '#ff5ca8', k=pop((t - A[5] - 0.2) / 0.5))

def cue_line(cue, id):
    return next((l for l in cue['lines'] if l['id'] == id), None)
