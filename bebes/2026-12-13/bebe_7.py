"""bebe-7 — Canción original "¡A bañarse!" (Pompi en la bañera, Lalo canta los ¡splash!)."""
import math
from baby import *

NAME = 'bebe-7'
BPM = 88; BEAT = 60 / BPM; BAR = 4 * BEAT
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)
LYR = [  # (compás, voz, texto, palabra grande, acción)
    (1, 'MC', 'Al agua, al agua,', 'AL AGUA', 'agua'),
    (2, 'L', '¡Splash, splash!', '¡SPLASH!', 'splash'),
    (3, 'MC', 'Espuma en la cabeza,', 'ESPUMA', 'espuma'),
    (4, 'MC', '¡Frota, frota, frota!', '¡FROTA!', 'frota'),
    (5, 'MC', 'Lavo las manitos,', 'MANITOS', 'manos'),
    (6, 'L', '¡Splash, splash!', '¡SPLASH!', 'splash'),
    (7, 'MC', 'Lavo los piecitos,', 'PIECITOS', 'pies'),
    (8, 'L', '¡Splash, splash!', '¡SPLASH!', 'splash'),
    (9, 'MC', 'Patito amarillo,', 'PATITO', 'patito'),
    (10, 'MC', 'nada, nada, ¡cua!', '¡CUA!', 'patito'),
    (11, 'A', '¡Qué limpito estoy!', '¡LIMPITO!', 'limpio'),
    (12, 'L', '¡Splash, splash!', '¡SPLASH!', 'splash'),
]

def splashes(cue):
    return [a for l in cue['lines'] for w, a, b in l['words'] if 'splash' in w.lower()]

def build(tl):
    import baby_audio as ba
    tl.L('h0', 'A', '¡A bañarse!', at=0.3, block=False)
    for i, (k, v, txt, *_r) in enumerate(LYR):
        tl.L(f'l{i}', v, txt, at=k * BAR + 0.08, block=False); tl.marks[f'l{i}'] = round(k * BAR, 3)
    tl.L('o', 'A', '¡Chau, chau!', at=13 * BAR + 0.1, block=False); tl.marks['o'] = round(13 * BAR, 3)
    for at in splashes(dict(lines=tl.lines)): tl.S(ba.sfx_splash(0.8), at + 0.03)
    cua = [a for l in tl.lines for w, a, b in l['words'] if 'cua' in w.lower()]
    for at in cua: tl.S(ba.sfx_boing(0.6), at)
    tl.S(ba.sfx_twinkle('G'), 11 * BAR + 0.9, 0.8)
    tl.S(ba.sfx_bubbles(4, 0.6), 0.1)
    dur = 14 * BAR + 0.6
    mel = [(0, 1, 1), (0, 1, 1), (4, 1, 1), (4, 1, 1), (5, 1, 0.5), (4, 1, 0.5), (2, 1, 1), (4, 1, 2),
           (3, 1, 1), (3, 1, 1), (2, 1, 1), (2, 1, 1), (1, 1, 1), (2, 1, 1), (0, 1, 2)]
    return dur, [(0, ba.song_bed(dur, 'G', BPM, prog=(0, 3, 4, 0, 0, 3, 4, 0), lead='xylo', comp='uke', seed=91, melody=mel, gain_lead=0.55), 1.0)]

TX, TY, TS = 470, 1290, 0.86     # bañera

def room(ctx, t):
    background(ctx, t, '#c9efff', '#fff0f7', dots=['#ffffff', '#d6f0ff'])
    ctx.set_source_rgba(1, 1, 1, 0.45); ctx.set_line_width(4)
    for x in range(0, W + 1, 135): ctx.move_to(x, 200); ctx.line_to(x, 1480); ctx.stroke()
    for y in range(200, 1481, 135): ctx.move_to(0, y); ctx.line_to(W, y); ctx.stroke()
    ctx.set_source_rgba(*rgb('#ffd6e7')); ctx.rectangle(0, 1480, W, H - 1480); ctx.fill()
    ctx.set_source_rgba(*rgb('#ffc2da')); ctx.rectangle(0, 1480, W, 20); ctx.fill()
    # alfombrita redonda
    ctx.save(); ctx.translate(480, 1700); ctx.scale(1, 0.28); ball(ctx, 0, 0, 330, '#b9a7ff'); ctx.restore()

def draw(ctx, t, cue):
    mk = cue['marks']; SP = splashes(cue)
    room(ctx, t)
    idx = -1
    for i in range(len(LYR)):
        if t >= mk[f'l{i}']: idx = i
    if t >= mk['o']: idx = len(LYR)
    act = LYR[idx][4] if 0 <= idx < len(LYR) else ''
    mC = talking(cue, t, 'MC'); mA = talking(cue, t, 'A'); mL = talking(cue, t, 'L')
    beat = math.sin((t / BEAT) % 1 * 2 * math.pi)
    # agua de atrás, Pompi, espuma en la cabeza, esponja
    bathtub(ctx, TX, TY, TS, t, front=False)
    px, py, pr = TX, TY - 300, 200
    tilt = 0.06 * math.sin(t * 2.0)
    critter(ctx, 'pompi', px, py, pr, t, mouth=max(mC, mA), floor=False, squash=beat, tilt=tilt,
            wave=1.0 if act in ('manos',) or idx >= len(LYR) else 0)
    if t >= mk['l2'] + 0.3:   # espuma en la cabeza (aparece suave y queda)
        fa = ease((t - mk['l2'] - 0.3) / 0.8) * (1 - ease((t - mk['l10'] - 0.2) / 0.8))
        if fa > 0: foam(ctx, px, py - pr * 0.95, 1.3, n=9, seed=2, a=fa)
    if act == 'frota':
        a = (t - mk['l3']) * 4.5
        sx, sy = px + 110 * math.cos(a), py - pr * 0.95 + 45 * math.sin(a) - 30
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(0.3 * math.sin(a)); rrect(ctx, -70, -45, 140, 90, 30); ctx.set_source_rgba(*rgb('#ff9ad5')); ctx.fill()
        ctx.set_source_rgba(1, 1, 1, 0.5)
        for dx, dy in ((-30, -10), (20, 15), (35, -20)): ctx.arc(dx, dy, 9, 0, 2 * math.pi); ctx.fill()
        ctx.restore()
    if act == 'pies':   # piecitos que salen del agua y se mueven
        for sx in (-1, 1):
            k = ease((t - mk['l6'] - 0.2) / 0.6) * (1 - ease((t - mk['l7'] + 0.5) / 0.5))
            fx, fy = px + sx * 260, TY - 175 * TS - 60 * k + 12 * math.sin(t * 8 + sx)
            ctx.set_source_rgba(*rgb('#ff9f1c'))
            for j in (-1, 0, 1): ctx.save(); ctx.translate(fx + j * 22, fy); ctx.rotate(j * 0.35); ctx.scale(0.55, 1); ctx.arc(0, 0, 30, 0, 2 * math.pi); ctx.restore(); ctx.fill()
    # espuma en el borde y frente de la bañera
    for j in range(9): foam(ctx, TX - 330 + j * 82, TY - 165 * TS, 0.7, n=4, seed=j)
    bathtub(ctx, TX, TY, TS, t, front=True)
    # patito de goma flotando (en "patito" cruza nadando)
    if act == 'patito':
        dk = ease((t - mk['l8']) / (2 * BAR - 0.6)); dx = TX + 330 - 660 * dk
    else: dx = TX + 330 if idx < 8 else TX - 330
    critter(ctx, 'pato', dx, TY - 255 * TS + 8 * math.sin(t * 2.5), 72, t, mouth=mC if act == 'patito' else 0, color='#ffe14d', floor=False, seed=6)
    # gotitas en cada splash
    for j, ts in enumerate(SP): droplets(ctx, TX + (-300, 300)[j % 2], TY - 170, ts, t, n=7, spread=240, seed=j)
    # Lalo con su toallita, canta los splash
    lx, ly = 920, 1600
    critter(ctx, 'lalo', lx, ly, 140, t, mouth=mL, seed=5, squash=beat, wave=1.0 if idx >= len(LYR) else 0)
    ctx.save(); ctx.translate(lx - 95, ly + 60); ctx.rotate(0.25); rrect(ctx, -45, -70, 90, 150, 28); ctx.set_source_rgba(*rgb('#ff9ad5')); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.6); ctx.rectangle(-45, 40, 90, 12); ctx.fill(); ctx.restore()
    # brillitos de limpio (lentos, sin destellos)
    if act == 'limpio' or idx >= len(LYR):
        tl0 = mk['l10']
        for j in range(6):
            a = j * math.pi / 3 + t * 0.4; k = ease((t - tl0 - j * 0.15) / 0.6)
            if k > 0: sparkle(ctx, px + math.cos(a) * 300, py - 40 + math.sin(a) * 240, 60 * k, 0.95, '#ffd23f')
    # palabra grande
    if idx < 0: word(ctx, '¡AL BAÑO!', W / 2, 600, 160, '#2f9bff', k=pop((t - 0.3) / 0.7))
    elif idx < len(LYR):
        w = LYR[idx][3]
        if w == '¡SPLASH!':
            tp = next((p for p in SP if p >= mk[f'l{idx}']), mk[f'l{idx}']); kk = pop((t - tp) / 0.4) if t >= tp else 0
        else: kk = pop((t - mk[f'l{idx}']) / 0.5)
        word(ctx, w, W / 2, 600, 150, {'¡SPLASH!': '#2f9bff', 'ESPUMA': '#7b6cf6', '¡FROTA!': '#ff5ca8', 'MANITOS': '#ff8c42', 'PIECITOS': '#ff8c42',
                                        'PATITO': '#f2a900', '¡CUA!': '#f2a900', '¡LIMPITO!': '#00b39b', 'AL AGUA': '#2f9bff'}.get(w, '#2f9bff'), k=kk)
    else: word(ctx, '¡CHAU!', W / 2, 600, 170, '#ff5ca8', k=pop((t - mk['o']) / 0.5))
