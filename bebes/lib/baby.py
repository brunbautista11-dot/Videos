#!/usr/bin/env python3
"""Motor 2D para videos de bebés (cairo + ffmpeg). Rápido: ~1-2 min por video de 40 s.

Cada video es un archivo .py con:
  NAME = "bebe-1"
  def build(tl): ...        # arma el audio con la línea de tiempo `tl` (ver baby_audio.py) y devuelve (dur, beds)
  def draw(ctx, t, cue): ...   # dibuja el fotograma del segundo t; cue = dict(dur, lines, marks)

Uso:  python3 bebes/lib/run.py <video.py> audio|still|render [t1,t2,...]
"""
import math, os
import cairocffi as cairo

W, H = 1080, 1920
FONT = "Poppins"

# ------------------------------------------------------------------ util
def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def pop(x):
    """entrada suave con un pequeño rebote (sin golpes bruscos)"""
    x = clamp(x); c = 1.2
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def rgb(h, a=1.0):
    h = h.lstrip('#'); return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)
def mix(c1, c2, k): return tuple(c1[i] * (1 - k) + c2[i] * k for i in range(4))
def lighter(c, k=0.35): return mix(c, (1, 1, 1, c[3]), k)
def darker(c, k=0.25): return mix(c, (0, 0, 0, c[3]), k)
def win(t, a, b, fi=0.6, fo=0.6):
    """0..1: aparece en a, desaparece en b (fundidos suaves)"""
    if t < a or t > b + fo: return 0.0
    return ease((t - a) / fi) * (1 - ease((t - b) / fo))

def talking(cue, t, spk=None):
    """apertura de boca 0..1 si alguien está hablando en t"""
    for l in cue['lines']:
        if spk and l['spk'] != spk: continue
        for w, a, b in l['words']:
            if a <= t <= b + 0.05:
                return 0.35 + 0.65 * abs(math.sin((t - a) * 14))
    return 0.0

# ------------------------------------------------------------------ fondo
_bgcache = {}
def background(ctx, t, top, bot, dots=None, seed=1):
    key = (top, bot)
    if key not in _bgcache:
        s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s)
        g = cairo.LinearGradient(0, 0, 0, H); g.add_color_stop_rgba(0, *rgb(top)); g.add_color_stop_rgba(1, *rgb(bot))
        c.set_source(g); c.paint(); _bgcache[key] = s
    ctx.set_source_surface(_bgcache[key]); ctx.paint()
    # burbujitas de luz que flotan muy despacio
    dots = dots or ['#ffffff']
    for i in range(14):
        ph = (i * 0.618 + seed * 0.37) % 1
        x = (ph * 1.7 % 1) * W + 40 * math.sin(t * 0.3 + i)
        y = H - ((t * (18 + 6 * (i % 3)) + ph * H) % (H + 300)) + 150
        r = 30 + 35 * ((i * 0.41) % 1)
        ctx.set_source_rgba(*rgb(dots[i % len(dots)], 0.16)); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()

def ground(ctx, y, color, t=0, wave=18):
    ctx.move_to(0, y)
    for x in range(0, W + 40, 40):
        ctx.line_to(x, y + wave * math.sin(x / 170 + 0.2 * t))
    ctx.line_to(W, H); ctx.line_to(0, H); ctx.close_path()
    g = cairo.LinearGradient(0, y, 0, H); g.add_color_stop_rgba(0, *lighter(rgb(color), 0.12)); g.add_color_stop_rgba(1, *darker(rgb(color), 0.12))
    ctx.set_source(g); ctx.fill()

def cloud(ctx, x, y, s=1.0, a=0.95):
    ctx.set_source_rgba(1, 1, 1, a)
    for dx, dy, r in ((-60, 10, 55), (0, -20, 75), (70, 5, 60), (20, 30, 55), (-20, 30, 50)):
        ctx.arc(x + dx * s, y + dy * s, r * s, 0, 2 * math.pi); ctx.fill()

def sun(ctx, x, y, r, t):
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.15)
    ctx.set_source_rgba(*rgb('#ffd54a', 0.55))
    for i in range(10):
        a = i * math.pi / 5
        ctx.save(); ctx.rotate(a); ctx.move_to(r * 1.15, -14); ctx.line_to(r * 1.55, 0); ctx.line_to(r * 1.15, 14); ctx.close_path(); ctx.fill(); ctx.restore()
    ctx.restore()
    g = cairo.RadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.add_color_stop_rgba(0, *rgb('#fff3a0')); g.add_color_stop_rgba(1, *rgb('#ffc928'))
    ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
    face(ctx, x, y + r * 0.05, r * 0.8, t, mouth=0, seed=9)

# ------------------------------------------------------------------ caras y personajes
def face(ctx, x, y, r, t, mouth=0.0, look=(0, 0), seed=0, eye_y=-0.08, eye_dx=0.34, cheeks=True, eyes_closed=False):
    """ojos grandes + mejillas + sonrisa. mouth 0 = sonrisa, >0 = boca abierta (hablando/cantando)"""
    per = 3.6 + (seed % 3) * 0.7
    bl = ((t + seed * 1.3) % per)
    blink = 1.0 if bl > 0.22 else abs(bl - 0.11) / 0.11      # parpadeo lento y suave
    if eyes_closed: blink = 0.08
    for sx in (-1, 1):
        ex, ey = x + sx * eye_dx * r, y + eye_y * r
        ew, eh = 0.17 * r, 0.21 * r * max(0.08, blink)
        ctx.save(); ctx.translate(ex, ey); ctx.scale(1, eh / ew)
        ctx.set_source_rgba(0.13, 0.1, 0.16, 1); ctx.arc(0, 0, ew, 0, 2 * math.pi); ctx.fill()
        if blink > 0.4:
            ctx.set_source_rgba(1, 1, 1, 1); ctx.arc(-ew * 0.32 + look[0] * ew * .2, -ew * 0.35 + look[1] * ew * .2, ew * 0.36, 0, 2 * math.pi); ctx.fill()
            ctx.arc(ew * 0.35, ew * 0.3, ew * 0.15, 0, 2 * math.pi); ctx.fill()
        ctx.restore()
    if cheeks:
        ctx.set_source_rgba(1, 0.45, 0.55, 0.38)
        for sx in (-1, 1):
            ctx.save(); ctx.translate(x + sx * 0.56 * r, y + 0.16 * r); ctx.scale(1, 0.6); ctx.arc(0, 0, 0.13 * r, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    my = y + 0.2 * r
    if mouth <= 0.02:
        ctx.set_line_width(0.055 * r); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_source_rgba(0.25, 0.12, 0.14, 1)
        ctx.arc(x, my - 0.06 * r, 0.16 * r, 0.25 * math.pi, 0.75 * math.pi); ctx.stroke()
    else:
        h = 0.05 * r + 0.16 * r * mouth
        ctx.save(); ctx.translate(x, my + 0.02 * r); ctx.scale(1, h / (0.13 * r))
        ctx.set_source_rgba(0.45, 0.1, 0.18, 1); ctx.arc(0, 0, 0.13 * r, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(1, 0.5, 0.55, 1); ctx.arc(0, 0.06 * r, 0.075 * r, 0, 2 * math.pi); ctx.fill()
        ctx.restore()

def ball(ctx, x, y, r, color, shade=True):
    c = rgb(color) if isinstance(color, str) else color
    g = cairo.RadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r * 1.05)
    g.add_color_stop_rgba(0, *lighter(c, 0.45)); g.add_color_stop_rgba(0.55, *c); g.add_color_stop_rgba(1, *darker(c, 0.18 if shade else 0))
    ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()

def shadow(ctx, x, y, r, a=0.18):
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.22); ctx.set_source_rgba(0, 0, 0, a); ctx.arc(0, 0, r, 0, 2 * math.pi); ctx.fill(); ctx.restore()

def critter(ctx, kind, x, y, r, t, mouth=0.0, color=None, seed=0, squash=None, tilt=None, wave=0.0, floor=True, sleep=False):
    """Personajes redondos del canal y animalitos. kind: pompi, lalo, vaca, pato, oveja, cerdito, perrito, gato, pollito, gallina, plain"""
    bob = math.sin(t * 2.2 + seed) if squash is None else squash
    sq = 0.035 * bob
    if floor: shadow(ctx, x, y + r * 0.98, r * 0.85)
    ctx.save(); ctx.translate(x, y + r); ctx.rotate(0.04 * math.sin(t * 1.3 + seed) if tilt is None else tilt)
    ctx.scale(1 + sq, 1 - sq); ctx.translate(0, -r)
    X, Y = 0, 0
    C = {'pompi': '#ffd23f', 'lalo': '#7cc6fe', 'vaca': '#fbfbf8', 'pato': '#fdfdf7', 'oveja': '#f4f1ea', 'cerdito': '#ffb3c6',
         'perrito': '#d9a066', 'gato': '#ffa94d', 'pollito': '#ffe45c', 'gallina': '#fff7ef', 'plain': '#ff8fab'}
    col = rgb(color) if color else rgb(C.get(kind, '#ff8fab'))
    # ---- detrás del cuerpo
    if kind == 'lalo' or kind == 'gato':
        for sx in (-1, 1):
            if kind == 'lalo':
                ball(ctx, sx * r * 0.68, -r * 0.72, r * 0.3, col); ctx.set_source_rgba(*rgb('#ffc2d1')); ctx.arc(sx * r * 0.68, -r * 0.72, r * 0.16, 0, 2 * math.pi); ctx.fill()
            else:
                ctx.set_source_rgba(*darker(col, 0.05)); ctx.move_to(sx * r * 0.85, -r * 0.35); ctx.line_to(sx * r * 0.62, -r * 1.12); ctx.line_to(sx * r * 0.2, -r * 0.8); ctx.close_path(); ctx.fill()
    if kind == 'vaca':
        for sx in (-1, 1):
            ctx.set_source_rgba(*rgb('#f2d7a6')); ctx.move_to(sx * r * 0.5, -r * 0.7); ctx.curve_to(sx * r * 0.6, -r * 1.15, sx * r * 0.85, -r * 1.1, sx * r * 0.82, -r * 1.0); ctx.line_to(sx * r * 0.7, -r * 0.62); ctx.close_path(); ctx.fill()
            ctx.save(); ctx.translate(sx * r * 0.98, -r * 0.42); ctx.rotate(sx * 0.5); ctx.scale(1, 0.55); ctx.set_source_rgba(*rgb('#eeeae2')); ctx.arc(0, 0, r * 0.22, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    if kind == 'cerdito':
        for sx in (-1, 1):
            ctx.set_source_rgba(*darker(col, 0.08)); ctx.move_to(sx * r * 0.35, -r * 0.88); ctx.line_to(sx * r * 0.78, -r * 1.08); ctx.line_to(sx * r * 0.8, -r * 0.55); ctx.close_path(); ctx.fill()
    if kind == 'oveja':
        for i in range(14):
            a = i / 14 * 2 * math.pi
            ball(ctx, math.cos(a) * r * 0.9, math.sin(a) * r * 0.9, r * 0.3, col)
    if kind in ('pompi', 'pollito'):
        ctx.set_source_rgba(*darker(col, 0.05))
        for dx, h in ((-0.12, 0.28), (0.02, 0.36), (0.15, 0.26)):
            ctx.save(); ctx.translate(dx * r, -r * 0.95); ctx.rotate(dx * 2.5); ctx.scale(0.45, 1); ctx.arc(0, -h * r * 0.4, h * r * 0.45, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    if kind == 'gallina':
        ctx.set_source_rgba(*rgb('#ff5d5d'))
        for dx in (-0.16, 0.0, 0.16):
            ctx.arc(dx * r, -r * 0.98, r * 0.14, 0, 2 * math.pi); ctx.fill()
    # ---- cuerpo
    ball(ctx, X, Y, r, col)
    if kind == 'vaca':
        ctx.set_source_rgba(0.2, 0.18, 0.2, 0.9)
        for dx, dy, rr in ((-0.55, -0.45, 0.22), (0.7, 0.42, 0.15), (-0.35, 0.62, 0.14)):
            ctx.save(); ctx.translate(dx * r, dy * r); ctx.scale(1.2, 0.9); ctx.arc(0, 0, rr * r, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    if kind == 'oveja':
        ctx.set_source_rgba(*rgb('#5b4a45')); ctx.save(); ctx.translate(0, r * 0.08); ctx.scale(0.78, 0.86); ctx.arc(0, 0, r * 0.7, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    if kind == 'perrito':
        for sx in (-1, 1):
            ctx.save(); ctx.translate(sx * r * 0.88, -r * 0.2); ctx.rotate(sx * (0.25 + 0.08 * math.sin(t * 2 + seed))); ctx.scale(0.45, 1)
            ctx.set_source_rgba(*darker(col, 0.3)); ctx.arc(0, r * 0.15, r * 0.42, 0, 2 * math.pi); ctx.fill(); ctx.restore()
        ctx.set_source_rgba(*lighter(col, 0.5)); ctx.save(); ctx.translate(0, r * 0.3); ctx.scale(1.1, 0.7); ctx.arc(0, 0, r * 0.4, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    if kind == 'gallina':
        ctx.set_source_rgba(*rgb('#ffb3b3', 0.9)); ctx.save(); ctx.translate(0, r * 0.47); ctx.scale(0.5, 0.8); ctx.arc(0, 0, r * 0.12, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    # alitas que saludan
    if kind in ('pompi', 'pollito', 'pato', 'gallina') or wave:
        for sx in (-1, 1):
            ang = sx * (0.35 + (1.5 * wave * (0.55 + 0.45 * math.sin(t * 4.5)) if sx == 1 else 0))
            ctx.save(); ctx.translate(sx * r * 0.92, r * 0.15); ctx.rotate(-ang); ctx.scale(0.5, 1)
            ctx.set_source_rgba(*darker(col, 0.1)); ctx.arc(0, -r * 0.18, r * 0.3, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    # ---- cara
    fy = 0.1 if kind == 'oveja' else 0
    face(ctx, 0, fy * r, r * (0.85 if kind == 'oveja' else 1), t, mouth=mouth if kind not in ('pato', 'pompi', 'pollito', 'gallina', 'cerdito', 'vaca', 'perrito') else 0, seed=seed,
         cheeks=kind != 'oveja', eyes_closed=sleep)
    if kind in ('pato', 'pompi', 'pollito', 'gallina'):    # pico que se abre
        o = mouth
        bw = 0.3 if kind == 'pato' else 0.18
        ctx.set_source_rgba(*rgb('#ff9f1c'))
        if o > 0.02:   # boca abierta (rosada) entre las dos mitades del pico: se nota que habla
            ctx.save(); ctx.translate(0, r * 0.2 + o * r * 0.06); ctx.scale(1, max(0.15, o * 0.55)); ctx.set_source_rgba(0.55, 0.12, 0.2, 1); ctx.arc(0, 0, bw * r * 0.75, 0, 2 * math.pi); ctx.fill(); ctx.restore()
        ctx.save(); ctx.translate(0, r * 0.18); ctx.scale(1, 0.5); ctx.arc(0, -o * r * 0.2, bw * r, math.pi, 2 * math.pi); ctx.fill(); ctx.restore()
        ctx.set_source_rgba(*rgb('#f07c00'))
        ctx.save(); ctx.translate(0, r * 0.18 + o * r * 0.2); ctx.scale(1, 0.4); ctx.arc(0, 0, bw * r * 0.9, 0, math.pi); ctx.fill(); ctx.restore()
    if kind in ('vaca', 'cerdito', 'perrito'):
        sc = {'vaca': (0.36, '#ffc8d0'), 'cerdito': (0.25, '#ff8fab'), 'perrito': (0.12, '#3b2a2a')}[kind]
        sy = r * (0.32 if kind != 'perrito' else 0.12)
        ctx.save(); ctx.translate(0, sy); ctx.scale(1, 0.68); ctx.set_source_rgba(*rgb(sc[1])); ctx.arc(0, 0, sc[0] * r, 0, 2 * math.pi); ctx.fill(); ctx.restore()
        if kind != 'perrito':
            ctx.set_source_rgba(*darker(rgb(sc[1]), 0.35))
            for sx in (-1, 1): ctx.arc(sx * sc[0] * r * 0.38, sy, sc[0] * r * 0.17, 0, 2 * math.pi); ctx.fill()
        # boquita abajo del hocico
        my = sy + (sc[0] * r * 0.75 if kind != 'perrito' else r * 0.17)
        if mouth > 0.02:
            ctx.save(); ctx.translate(0, my + r * 0.04); ctx.scale(1, 0.5 + mouth); ctx.set_source_rgba(0.45, 0.1, 0.18, 1); ctx.arc(0, 0, r * 0.08, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.restore()

# ------------------------------------------------------------------ formas y objetos
def shape_path(ctx, kind, x, y, r):
    if kind == 'circulo':
        ctx.arc(x, y, r, 0, 2 * math.pi)
    elif kind == 'cuadrado':
        s = r * 0.9; k = r * 0.22
        ctx.new_sub_path()
        for cx, cy, a0 in ((x + s - k, y - s + k, -math.pi / 2), (x + s - k, y + s - k, 0), (x - s + k, y + s - k, math.pi / 2), (x - s + k, y - s + k, math.pi)):
            ctx.arc(cx, cy, k, a0, a0 + math.pi / 2)
        ctx.close_path()
    elif kind == 'triangulo':
        pts = [(x + r * 1.1 * math.cos(a), y + 0.15 * r + r * 1.1 * math.sin(a)) for a in (-math.pi / 2, math.pi / 6, 5 * math.pi / 6)]
        k = r * 0.2; ctx.new_sub_path()
        for i in range(3):
            p0, p1, p2 = pts[i - 1], pts[i], pts[(i + 1) % 3]
            a = (p1[0] + (p0[0] - p1[0]) * 0.18, p1[1] + (p0[1] - p1[1]) * 0.18)
            b = (p1[0] + (p2[0] - p1[0]) * 0.18, p1[1] + (p2[1] - p1[1]) * 0.18)
            ctx.line_to(*a); ctx.curve_to(p1[0], p1[1], p1[0], p1[1], *b)
        ctx.close_path()
    elif kind == 'estrella':
        ctx.new_sub_path()
        for i in range(10):
            a = -math.pi / 2 + i * math.pi / 5; rr = r * (1.1 if i % 2 == 0 else 0.5)
            ctx.line_to(x + rr * math.cos(a), y + 0.05 * r + rr * math.sin(a))
        ctx.close_path()
    elif kind == 'corazon':
        ctx.move_to(x, y + r * 0.95)
        ctx.curve_to(x - r * 1.5, y - r * 0.05, x - r * 0.8, y - r * 1.15, x, y - r * 0.45)
        ctx.curve_to(x + r * 0.8, y - r * 1.15, x + r * 1.5, y - r * 0.05, x, y + r * 0.95)
        ctx.close_path()

def shape(ctx, kind, x, y, r, color, t=0, faced=True, mouth=0.0, seed=0, rot=0.0):
    c = rgb(color) if isinstance(color, str) else color
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    shape_path(ctx, kind, 0, 0, r)
    g = cairo.RadialGradient(-r * .35, -r * .4, r * .05, 0, 0, r * 1.2)
    g.add_color_stop_rgba(0, *lighter(c, 0.4)); g.add_color_stop_rgba(0.6, *c); g.add_color_stop_rgba(1, *darker(c, 0.15))
    ctx.set_source(g); ctx.fill_preserve()
    ctx.set_line_width(r * 0.05); ctx.set_source_rgba(*darker(c, 0.2)); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke()
    if faced:
        fy = {'triangulo': 0.25, 'corazon': -0.15, 'estrella': 0.05}.get(kind, 0)
        face(ctx, 0, fy * r, r * (0.7 if kind in ('triangulo', 'estrella') else 0.85), t, mouth=mouth, seed=seed)
    ctx.restore()

def balloon(ctx, x, y, r, color, t, seed=0):
    sw = 14 * math.sin(t * 1.5 + seed)
    ctx.set_source_rgba(1, 1, 1, 0.8); ctx.set_line_width(4)
    ctx.move_to(x, y + r * 1.15); ctx.curve_to(x + sw, y + r * 1.6, x - sw, y + r * 2.0, x + sw * 0.5, y + r * 2.5); ctx.stroke()
    c = rgb(color)
    ctx.save(); ctx.translate(x, y); ctx.scale(0.88, 1.05); ball(ctx, 0, 0, r, c); ctx.restore()
    ctx.set_source_rgba(*darker(c, 0.15)); ctx.move_to(x - 14, y + r * 1.15); ctx.line_to(x + 14, y + r * 1.15); ctx.line_to(x, y + r * 1.03); ctx.close_path(); ctx.fill()

# ------------------------------------------------------------------ texto
def word(ctx, text, x, y, size, color='#ff6b6b', k=1.0, outline='#ffffff'):
    """palabra grande (1-3 palabras), con borde y sombra; k = escala de entrada"""
    if k <= 0.01: return
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k)
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(size)
    ext = ctx.text_extents(text)
    if ext[2] > W * 0.9:
        f = W * 0.9 / ext[2]; ctx.set_font_size(size * f); ext = ctx.text_extents(text)
    tx, ty = -ext[2] / 2 - ext[0], ext[3] / 2 * 0.75
    ctx.move_to(tx + 6, ty + 10); ctx.text_path(text); ctx.set_source_rgba(0, 0, 0, 0.18); ctx.fill()
    ctx.move_to(tx, ty); ctx.text_path(text)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.set_line_width(size * 0.16); ctx.set_source_rgba(*rgb(outline)); ctx.stroke_preserve()
    ctx.set_source_rgba(*rgb(color)); ctx.fill()
    ctx.restore()

def sparkle(ctx, x, y, r, a=1.0, color='#fff6a5'):
    ctx.set_source_rgba(*rgb(color, a))
    ctx.move_to(x, y - r); ctx.curve_to(x, y, x, y, x + r, y); ctx.curve_to(x, y, x, y, x, y + r); ctx.curve_to(x, y, x, y, x - r, y); ctx.curve_to(x, y, x, y, x, y - r); ctx.fill()

def fade_black(ctx, a):
    if a > 0: ctx.set_source_rgba(1, 1, 1, a); ctx.paint()

# ------------------------------------------------------------------ piezas nuevas (2026-12-13): vehículos, frutas, luna, burbujas
def rrect(ctx, x, y, w, h, k):
    """rectángulo redondeado con esquina superior izquierda en (x, y)"""
    k = min(k, w / 2, h / 2); ctx.new_sub_path()
    ctx.arc(x + w - k, y + k, k, -math.pi / 2, 0); ctx.arc(x + w - k, y + h - k, k, 0, math.pi / 2)
    ctx.arc(x + k, y + h - k, k, math.pi / 2, math.pi); ctx.arc(x + k, y + k, k, math.pi, 1.5 * math.pi); ctx.close_path()

def _fill_grad(ctx, c, y0, y1):
    g = cairo.LinearGradient(0, y0, 0, y1); g.add_color_stop_rgba(0, *lighter(c, 0.3)); g.add_color_stop_rgba(1, *darker(c, 0.12))
    ctx.set_source(g); ctx.fill()

def wheel(ctx, x, y, r, t, speed=1.0):
    ctx.set_source_rgba(*rgb('#3d3a4a')); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(*rgb('#d9d6e3')); ctx.arc(x, y, r * 0.5, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(*rgb('#9c98ad')); ctx.set_line_width(r * 0.12)
    for i in range(3):
        a = t * 3 * speed + i * 2 * math.pi / 3
        ctx.move_to(x, y); ctx.line_to(x + r * 0.45 * math.cos(a), y + r * 0.45 * math.sin(a)); ctx.stroke()

def vehicle(ctx, kind, x, y, s, t, color=None, mouth=0.0, seed=0, moving=True):
    """auto, colectivo, tren, avion, barco — mirando a la derecha, con carita. (x, y) = centro; s = escala (1 ≈ 300 px de ancho)"""
    C = {'auto': '#ff5c5c', 'colectivo': '#ffb703', 'tren': '#4d96ff', 'avion': '#f4f7ff', 'barco': '#ff7aa8'}
    c = rgb(color or C[kind]); bob = 4 * s * math.sin(t * 6 + seed) if moving and kind in ('auto', 'colectivo', 'tren') else 0
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s)
    if kind == 'auto':
        shadow(ctx, 0, 95, 170, 0.15)
        rrect(ctx, -75, -105, 150, 80, 40); ctx.set_source_rgba(*lighter(c, 0.1)); ctx.fill()
        ctx.set_source_rgba(*rgb('#cdeeff')); rrect(ctx, -55, -90, 50, 55, 18); ctx.fill(); rrect(ctx, 5, -90, 50, 55, 18); ctx.fill()
        rrect(ctx, -160, -45, 320, 110, 50); _fill_grad(ctx, c, -45, 65)
        ctx.set_source_rgba(*rgb('#fff3b0')); ctx.arc(150, 5, 14, 0, 2 * math.pi); ctx.fill()
        face(ctx, 85, 5, 70, t, mouth=mouth, seed=seed)
        wheel(ctx, -95, 65, 42, t); wheel(ctx, 95, 65, 42, t)
    elif kind == 'colectivo':
        shadow(ctx, 0, 110, 210, 0.15)
        rrect(ctx, -200, -130, 400, 210, 45); _fill_grad(ctx, c, -130, 80)
        ctx.set_source_rgba(*rgb('#cdeeff'))
        for i in range(3): rrect(ctx, -180 + i * 95, -110, 80, 70, 16); ctx.fill()
        rrect(ctx, 105, -110, 80, 95, 16); ctx.fill()
        ctx.set_source_rgba(*darker(c, 0.15)); ctx.rectangle(-200, 0, 400, 14); ctx.fill()
        face(ctx, 145, 35, 60, t, mouth=mouth, seed=seed, eye_y=-0.15)
        wheel(ctx, -120, 80, 44, t); wheel(ctx, 120, 80, 44, t)
    elif kind == 'tren':
        shadow(ctx, -40, 112, 260, 0.15)
        # vagón
        rrect(ctx, -300, -60, 170, 140, 26); _fill_grad(ctx, rgb('#ffb703'), -60, 80)
        ctx.set_source_rgba(*rgb('#cdeeff')); rrect(ctx, -280, -40, 55, 50, 12); ctx.fill(); rrect(ctx, -205, -40, 55, 50, 12); ctx.fill()
        wheel(ctx, -265, 85, 30, t); wheel(ctx, -165, 85, 30, t)
        ctx.set_source_rgba(*rgb('#6b6880')); ctx.rectangle(-135, 40, 40, 12); ctx.fill()
        # locomotora
        rrect(ctx, -100, -150, 110, 230, 26); _fill_grad(ctx, darker(c, 0.05), -150, 80)
        ctx.set_source_rgba(*rgb('#cdeeff')); rrect(ctx, -82, -130, 74, 60, 14); ctx.fill()
        rrect(ctx, 0, -40, 180, 120, 50); _fill_grad(ctx, c, -40, 80)
        ctx.set_source_rgba(*darker(c, 0.3)); rrect(ctx, 95, -110, 46, 75, 12); ctx.fill()
        face(ctx, 110, 25, 55, t, mouth=mouth, seed=seed)
        wheel(ctx, -50, 85, 36, t); wheel(ctx, 60, 85, 30, t); wheel(ctx, 140, 85, 30, t)
        if moving:   # humito redondo, lento
            for i in range(4):
                ph = (t * 0.6 + i / 4) % 1
                ctx.set_source_rgba(1, 1, 1, 0.75 * (1 - ph)); ctx.arc(118 - ph * 120, -125 - ph * 170, 18 + 30 * ph, 0, 2 * math.pi); ctx.fill()
    elif kind == 'avion':
        ctx.rotate(-0.05 + 0.03 * math.sin(t * 1.5))
        ctx.set_source_rgba(*rgb('#ff6b6b')); ctx.move_to(-170, -20); ctx.line_to(-215, -125); ctx.line_to(-160, -125); ctx.line_to(-110, -25); ctx.close_path(); ctx.fill()
        ctx.save(); ctx.scale(1, 0.36); ctx.arc(0, 0, 220, 0, 2 * math.pi); ctx.restore(); _fill_grad(ctx, c, -80, 80)
        ctx.set_source_rgba(*rgb('#4d96ff'))
        for i in range(4): ctx.arc(-110 + i * 45, -12, 14, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(*rgb('#ff6b6b')); ctx.move_to(-40, 20); ctx.line_to(30, 20); ctx.line_to(-30, 125); ctx.line_to(-85, 125); ctx.close_path(); ctx.fill()
        face(ctx, 150, 0, 52, t, mouth=mouth, seed=seed, cheeks=True)
    elif kind == 'barco':
        ctx.rotate(0.05 * math.sin(t * 1.4))
        ctx.set_source_rgba(*rgb('#ffffff')); rrect(ctx, -90, -150, 170, 110, 22); ctx.fill()
        ctx.set_source_rgba(*rgb('#4d96ff')); ctx.arc(-45, -100, 18, 0, 2 * math.pi); ctx.fill(); ctx.arc(10, -100, 18, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(*rgb('#ffb703')); rrect(ctx, 20, -230, 45, 90, 10); ctx.fill()
        ctx.move_to(-220, -45); ctx.line_to(230, -45); ctx.curve_to(200, 40, 170, 70, 130, 70); ctx.line_to(-150, 70); ctx.curve_to(-190, 70, -205, 20, -220, -45); ctx.close_path()
        _fill_grad(ctx, c, -45, 70)
        face(ctx, 40, 10, 62, t, mouth=mouth, seed=seed)
    ctx.restore()

def water(ctx, y, t, color='#5ec4ff'):
    for k, (cc, a) in enumerate(((lighter(rgb(color), 0.2), 0.9), (rgb(color), 1.0))):
        ctx.move_to(0, y + k * 40)
        for xx in range(0, W + 30, 30): ctx.line_to(xx, y + k * 40 + 14 * math.sin(xx / 90 + t * (1.2 + 0.4 * k) + k))
        ctx.line_to(W, H); ctx.line_to(0, H); ctx.close_path(); ctx.set_source_rgba(cc[0], cc[1], cc[2], a); ctx.fill()

def fruit(ctx, kind, x, y, r, t, mouth=0.0, seed=0):
    """manzana, banana, naranja, uva, pera, frutilla — con carita"""
    ctx.save(); ctx.translate(x, y)
    leaf = lambda lx, ly, a, sz: (ctx.save(), ctx.translate(lx, ly), ctx.rotate(a), ctx.scale(1, 0.5), ctx.set_source_rgba(*rgb('#55c36a')), ctx.arc(0, 0, sz, 0, 2 * math.pi), ctx.fill(), ctx.restore())
    stem = lambda sx, sy, h: (ctx.set_source_rgba(*rgb('#8a5a3c')), ctx.set_line_width(r * 0.09), ctx.set_line_cap(cairo.LINE_CAP_ROUND), ctx.move_to(sx, sy), ctx.curve_to(sx, sy - h * 0.5, sx + h * 0.2, sy - h, sx + h * 0.25, sy - h), ctx.stroke())
    fy = 0.05
    if kind == 'manzana':
        stem(0, -r * 0.8, r * 0.4); leaf(r * 0.3, -r * 1.05, -0.5, r * 0.28)
        c = rgb('#ff4d5e'); ball(ctx, -r * 0.3, 0, r * 0.82, c); ball(ctx, r * 0.3, 0, r * 0.82, c); ball(ctx, 0, r * 0.08, r * 0.85, c)
    elif kind == 'naranja':
        stem(0, -r * 0.9, r * 0.2); leaf(r * 0.28, -r * 0.98, -0.4, r * 0.28)
        ball(ctx, 0, 0, r, '#ff9f1c')
        ctx.set_source_rgba(1, 1, 1, 0.18)
        for i in range(9): a = i * 2.4; ctx.arc(r * 0.6 * math.cos(a), r * 0.6 * math.sin(a) * 0.9, r * 0.03, 0, 2 * math.pi); ctx.fill()
    elif kind == 'pera':
        stem(0, -r * 1.25, r * 0.35); leaf(r * 0.25, -r * 1.4, -0.6, r * 0.24)
        c = rgb('#a8d84e'); ball(ctx, 0, -r * 0.62, r * 0.6, c); ball(ctx, 0, r * 0.15, r * 0.92, c); fy = 0.2
    elif kind == 'uva':
        stem(0, -r * 1.05, r * 0.3); leaf(r * 0.3, -r * 1.1, -0.4, r * 0.3)
        for (dx, dy) in ((-0.5, -0.65), (0, -0.7), (0.5, -0.65), (-0.75, -0.15), (-0.25, -0.2), (0.25, -0.2), (0.75, -0.15), (-0.5, 0.3), (0, 0.32), (0.5, 0.3), (-0.25, 0.75), (0.25, 0.75)):
            ball(ctx, dx * r, dy * r, r * 0.33, '#9b5de5')
        fy = 0.0
    elif kind == 'banana':
        c = rgb('#ffd93d')
        ctx.move_to(-r * 1.15, -r * 0.55)
        ctx.curve_to(-r * 0.9, r * 0.95, r * 0.9, r * 0.95, r * 1.15, -r * 0.55)
        ctx.curve_to(r * 0.6, r * 0.25, -r * 0.6, r * 0.25, -r * 1.15, -r * 0.55); ctx.close_path()
        g = cairo.LinearGradient(0, -r * 0.5, 0, r * 0.8); g.add_color_stop_rgba(0, *lighter(c, 0.3)); g.add_color_stop_rgba(1, *darker(c, 0.15)); ctx.set_source(g); ctx.fill()
        ctx.set_source_rgba(*rgb('#6b4b2a')); ctx.arc(-r * 1.13, -r * 0.55, r * 0.07, 0, 2 * math.pi); ctx.fill(); ctx.arc(r * 1.13, -r * 0.55, r * 0.07, 0, 2 * math.pi); ctx.fill()
        face(ctx, 0, r * 0.38, r * 0.45, t, mouth=mouth, seed=seed, eye_y=-0.15); ctx.restore(); return
    elif kind == 'frutilla':
        c = rgb('#ff3d6e'); ctx.move_to(0, r * 1.0); ctx.curve_to(-r * 1.3, r * 0.1, -r * 1.0, -r * 0.95, 0, -r * 0.8); ctx.curve_to(r * 1.0, -r * 0.95, r * 1.3, r * 0.1, 0, r * 1.0)
        _fill_grad(ctx, c, -r, r)
        ctx.set_source_rgba(*rgb('#ffe6a0'))
        for i in range(10): a = i * 2.3; ctx.arc(r * 0.55 * math.cos(a), r * 0.15 + r * 0.45 * math.sin(a), r * 0.035, 0, 2 * math.pi); ctx.fill()
        for i in range(5): leaf(r * 0.3 * math.cos(i * 1.25 + 0.6), -r * 0.82 + r * 0.05 * math.sin(i * 1.25), i * 1.25, r * 0.22)
    face(ctx, 0, fy * r, r * 0.72, t, mouth=mouth, seed=seed)
    ctx.restore()

def moon(ctx, x, y, r, t, sleepy=True, bg='#23285e'):
    g = cairo.RadialGradient(x, y, r * 0.8, x, y, r * 1.9); g.add_color_stop_rgba(0, *rgb('#fff6c4', 0.35)); g.add_color_stop_rgba(1, *rgb('#fff6c4', 0))
    ctx.set_source(g); ctx.arc(x, y, r * 1.9, 0, 2 * math.pi); ctx.fill()
    ball(ctx, x, y, r, '#fff1a8')
    ctx.set_source_rgba(*rgb('#f3dc7a', 0.6))
    for dx, dy, rr in ((-0.4, -0.35, 0.14), (0.45, 0.4, 0.1), (0.35, -0.45, 0.08)): ctx.arc(x + dx * r, y + dy * r, rr * r, 0, 2 * math.pi); ctx.fill()
    face(ctx, x, y + r * 0.05, r * 0.75, t, seed=4, eyes_closed=sleepy)

def twinkle_star(ctx, x, y, r, t, seed=0, color='#ffe27a'):
    """estrellita que brilla despacito (sin parpadeo rápido)"""
    k = 0.85 + 0.15 * math.sin(t * 1.2 + seed * 1.7)
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.set_source_rgba(*rgb(color, 0.9)); shape_path(ctx, 'estrella', 0, 0, r); ctx.fill(); ctx.restore()

def bubble(ctx, x, y, r, t, seed=0, a=1.0):
    """burbuja transparente con brillo y tornasol suave (bien visible sobre fondos claros)"""
    g = cairo.RadialGradient(x, y, r * 0.2, x, y, r)
    g.add_color_stop_rgba(0, 0.85, 0.95, 1.0, 0.10 * a); g.add_color_stop_rgba(0.75, 0.7, 0.85, 1.0, 0.22 * a); g.add_color_stop_rgba(1, 0.55, 0.75, 1.0, 0.45 * a)
    ctx.set_source(g); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.75 * a); ctx.set_line_width(max(2.5, r * 0.04)); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.stroke()
    ctx.set_line_width(max(3, r * 0.07))
    for i, col in enumerate(('#ff7fc8', '#5fd3ff', '#9be86a')):
        ctx.set_source_rgba(*rgb(col, 0.8 * a)); a0 = t * 0.6 + seed + i * 2.1
        ctx.arc(x, y, r * (0.93 - i * 0.02), a0, a0 + 1.4); ctx.stroke()
    ctx.set_source_rgba(1, 1, 1, 0.9 * a); ctx.save(); ctx.translate(x - r * 0.4, y - r * 0.42); ctx.rotate(-0.7); ctx.scale(1, 0.55); ctx.arc(0, 0, r * 0.22, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.arc(x + r * 0.45, y + r * 0.4, r * 0.08, 0, 2 * math.pi); ctx.fill()

def glow_ring(ctx, x, y, r, t, color='#fff27a'):
    """aro de luz suave para señalar algo (late despacio)"""
    k = 1 + 0.06 * math.sin(t * 3)
    g = cairo.RadialGradient(x, y, r * 0.6 * k, x, y, r * 1.15 * k)
    g.add_color_stop_rgba(0, *rgb(color, 0)); g.add_color_stop_rgba(0.6, *rgb(color, 0.55)); g.add_color_stop_rgba(1, *rgb(color, 0))
    ctx.set_source(g); ctx.arc(x, y, r * 1.15 * k, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.9); ctx.set_line_width(max(4, r * 0.08)); ctx.arc(x, y, r * 0.85 * k, 0, 2 * math.pi); ctx.stroke()
    ctx.set_source_rgba(*rgb(color, 1.0)); ctx.set_line_width(max(2, r * 0.035)); ctx.arc(x, y, r * 0.85 * k, 0, 2 * math.pi); ctx.stroke()

# ------------------------------------------------------------------ piezas nuevas (2026-12-13, tanda B): dinos, instrumentos, lluvia, baño, escondites
def note_glyph(ctx, x, y, s, color='#7b6cf6', a=1.0):
    """notita musical redonda"""
    ctx.set_source_rgba(*rgb(color, a))
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35); ctx.scale(1, 0.75); ctx.arc(0, 0, 20 * s, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.rectangle(x + 15 * s, y - 70 * s, 7 * s, 70 * s); ctx.fill()
    ctx.move_to(x + 15 * s, y - 70 * s); ctx.curve_to(x + 40 * s, y - 60 * s, x + 50 * s, y - 40 * s, x + 38 * s, y - 25 * s)
    ctx.set_line_width(7 * s); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()

def bush(ctx, x, y, s=1.0, color='#6cc957'):
    """arbusto redondo (para esconderse). (x, y) = base al centro"""
    c = rgb(color)
    for dx, dy, r in ((-150, -90, 105), (150, -90, 105), (-75, -170, 115), (80, -175, 110), (0, -110, 140), (-200, -30, 70), (200, -30, 70)):
        ball(ctx, x + dx * s, y + dy * s, r * s, c)
    ctx.set_source_rgba(*rgb('#ff8fab'))
    for dx, dy in ((-120, -150), (60, -230), (150, -60), (-30, -70)):
        for j in range(5): a = j * 2 * math.pi / 5; ctx.arc(x + dx * s + 11 * s * math.cos(a), y + dy * s + 11 * s * math.sin(a), 8 * s, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 1)
    for dx, dy in ((-120, -150), (60, -230), (150, -60), (-30, -70)): ctx.arc(x + dx * s, y + dy * s, 6 * s, 0, 2 * math.pi); ctx.fill()

def gift_box(ctx, x, y, s, lid=0.0, color='#ff7aa8', ribbon='#ffd23f'):
    """caja de regalo; lid 0..1 = la tapa sube y se corre. (x, y) = base al centro"""
    c = rgb(color)
    rrect(ctx, x - 170 * s, y - 280 * s, 340 * s, 280 * s, 26 * s); _fill_grad(ctx, c, y - 280 * s, y)
    ctx.set_source_rgba(*rgb(ribbon)); ctx.rectangle(x - 28 * s, y - 280 * s, 56 * s, 280 * s); ctx.fill()
    ly = y - 280 * s - 240 * s * lid; lx = x + 200 * s * lid; ctx.save(); ctx.translate(lx, ly); ctx.rotate(0.45 * lid)
    rrect(ctx, -190 * s, -70 * s, 380 * s, 80 * s, 22 * s); _fill_grad(ctx, lighter(c, 0.08), -70 * s, 10 * s)
    ctx.set_source_rgba(*rgb(ribbon)); ctx.rectangle(-28 * s, -70 * s, 56 * s, 80 * s); ctx.fill()
    for sx in (-1, 1):
        ctx.save(); ctx.translate(sx * 50 * s, -100 * s); ctx.rotate(sx * 0.5); ctx.scale(1, 0.6); ctx.arc(0, 0, 50 * s, 0, 2 * math.pi); ctx.restore()
        ctx.fill()
    ctx.arc(0, -78 * s, 22 * s, 0, 2 * math.pi); ctx.fill(); ctx.restore()

def big_flower(ctx, x, y, s, t, color='#ff9ad5', center='#ffd23f'):
    """flor gigante con tallo y hojas (para esconderse). (x, y) = centro de la flor"""
    ctx.set_source_rgba(*rgb('#55c36a')); ctx.set_line_width(34 * s); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(x, y); ctx.line_to(x, y + 700 * s); ctx.stroke()
    for sx in (-1, 1):
        ctx.save(); ctx.translate(x + sx * 110 * s, y + 470 * s); ctx.rotate(sx * -0.5); ctx.scale(1, 0.42); ball(ctx, 0, 0, 120 * s, '#6cd47e'); ctx.restore()
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.08 * math.sin(t * 0.8))
    for i in range(8):
        a = i * math.pi / 4; ball(ctx, math.cos(a) * 150 * s, math.sin(a) * 150 * s, 105 * s, color)
    ball(ctx, 0, 0, 120 * s, center); ctx.restore()

def dino(ctx, kind, x, y, s, t, mouth=0.0, seed=0, neck=0.0, step=0.0):
    """dinosaurios simpáticos, redondos, mirando a la derecha. kind: cuello, cuernitos, rex, placas, bebe.
    (x, y) = centro del cuerpo; s = escala (1 ≈ 450 px de ancho). neck 0..1 estira el cuello (cuello). step = fase de caminata"""
    C = {'cuello': '#7ed957', 'cuernitos': '#b38cff', 'rex': '#5ec4ff', 'placas': '#ffab5e', 'bebe': '#ff9ac1'}
    c = rgb(C[kind]); belly = lighter(c, 0.55); dk = darker(c, 0.18)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    shadow(ctx, 0, 150, 220, 0.15)
    lift = lambda k: 14 * max(0, math.sin(step * math.pi + k * math.pi))
    if kind == 'rex': legs = [(-60, 0), (60, 1)]
    else: legs = [(-110, 1), (-40, 0), (70, 1), (130, 0)]
    for i, (lx, ph) in enumerate(legs):    # patas de atrás (más oscuras) y de adelante
        col = dk if i % 2 == 0 and kind != 'rex' else c
        rrect(ctx, lx - 34, 40 - lift(ph), 68, 115, 32); ctx.set_source_rgba(*col); ctx.fill()
        ctx.set_source_rgba(*lighter(col, 0.5))
        for k in (-16, 0, 16): ctx.arc(lx + k, 150 - lift(ph), 8, 0, 2 * math.pi); ctx.fill()
    # cola
    ctx.move_to(-120, -30); ctx.curve_to(-250, -10, -330, 40, -380, 10); ctx.curve_to(-330, 90, -220, 100, -110, 70); ctx.close_path()
    _fill_grad(ctx, c, -40, 100)
    if kind == 'placas':
        for i, (px, py, r) in enumerate(((-130, -95, 48), (-60, -135, 56), (20, -140, 56), (95, -110, 46))):
            ctx.save(); ctx.translate(px, py); ctx.rotate(-0.15 + 0.1 * i)
            ctx.move_to(-r * 0.75, r * 0.5); ctx.curve_to(-r * 0.6, -r * 0.6, -r * 0.1, -r * 1.1, 0, -r * 1.2); ctx.curve_to(r * 0.1, -r * 1.1, r * 0.6, -r * 0.6, r * 0.75, r * 0.5); ctx.close_path()
            ctx.set_source_rgba(*rgb(['#ff6b8b', '#ffd23f', '#7ed957', '#5ec4ff'][i])); ctx.fill(); ctx.restore()
    # cuerpo
    if kind == 'rex':
        ctx.save(); ctx.scale(0.85, 1.15); ball(ctx, 0, -10, 150, c); ctx.restore()
        ctx.save(); ctx.translate(25, 15); ctx.scale(0.6, 0.95); ctx.set_source_rgba(*belly); ctx.arc(0, 0, 110, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    else:
        ctx.save(); ctx.scale(1.35, 0.95); ball(ctx, 0, 0, 150, c); ctx.restore()
        ctx.save(); ctx.translate(20, 55); ctx.scale(1.4, 0.55); ctx.set_source_rgba(*belly); ctx.arc(0, 0, 105, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    # manchitas
    ctx.set_source_rgba(*lighter(c, 0.3))
    for dx, dy, r in ((-90, -50, 24), (-30, -85, 17), (-140, 10, 15)): ctx.arc(dx, dy, r, 0, 2 * math.pi); ctx.fill()
    # cabeza
    if kind == 'cuello':
        ny = -260 - 200 * neck; hx, hy, hr = 215, ny, 82
        ctx.move_to(90, -60); ctx.curve_to(150, -120, 170, ny + 120, hx - 55, ny + 30); ctx.line_to(hx + 40, ny + 40)
        ctx.curve_to(215, ny + 140, 200, -50, 175, 20); ctx.close_path(); _fill_grad(ctx, c, ny, 20)
    elif kind == 'rex':
        hx, hy, hr = 95, -205, 115
        for sx, ph in ((0, 0), (1, 1)):   # bracitos cortitos que saludan
            ctx.save(); ctx.translate(95 + 18 * sx, -40 + 15 * sx); ctx.rotate(0.5 + 0.35 * math.sin(t * 3 + ph)); ctx.scale(1, 0.55)
            ctx.set_source_rgba(*(darker(c, 0.08) if sx == 0 else c)); ctx.arc(28, 0, 30, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    else:
        hx, hy, hr = (215, -95, 100) if kind != 'bebe' else (200, -105, 115)
    if kind == 'cuernitos':   # gorguera detrás de la cabeza
        ctx.save(); ctx.translate(hx - 30, hy - 20); ctx.rotate(-0.3); ball(ctx, 0, 0, hr * 1.3, lighter(c, 0.25)); ctx.restore()
        ctx.set_source_rgba(*rgb('#ffd23f'))
        for i in range(7):
            a = -2.6 + i * 0.4; ctx.arc(hx - 30 + math.cos(a) * hr * 1.22, hy - 20 + math.sin(a) * hr * 1.22, 13, 0, 2 * math.pi); ctx.fill()
    ball(ctx, hx, hy, hr, c)
    # hocico redondo
    ctx.save(); ctx.translate(hx + hr * 0.15, hy + hr * 0.45); ctx.scale(1.15, 0.65); ctx.set_source_rgba(*lighter(c, 0.25)); ctx.arc(0, 0, hr * 0.5, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    if kind == 'cuernitos':
        for i, (dx, dy, hl) in enumerate(((-0.55, -0.75, 0.55), (0.45, -0.85, 0.55), (0.2, 0.05, 0.35))):
            bx, by = hx + dx * hr, hy + dy * hr
            ctx.move_to(bx - 0.17 * hr, by + 0.05 * hr); ctx.curve_to(bx - 0.1 * hr, by - hl * hr * 0.6, bx, by - hl * hr, bx + 0.05 * hr, by - hl * hr)
            ctx.curve_to(bx + 0.1 * hr, by - hl * hr * 0.5, bx + 0.17 * hr, by - 0.1 * hr, bx + 0.17 * hr, by + 0.05 * hr); ctx.close_path()
            ctx.set_source_rgba(*rgb('#fff4d6')); ctx.fill()
    face(ctx, hx, hy - hr * 0.08, hr * 0.85, t, mouth=mouth, seed=seed, eye_y=-0.1)
    ctx.restore()

def egg(ctx, x, y, r, t, crack=0.0, open_=0.0, color='#fff4d6'):
    """huevo con lunares. crack 0..1 = grietas; open_ 0..1 = la mitad de arriba sube y se va"""
    c = rgb(color); w = 0.08 * crack * math.sin(t * 9) if crack < 1 else 0
    ctx.save(); ctx.translate(x, y + r); ctx.rotate(w); ctx.translate(0, -r)
    def shell(top):
        ctx.save(); ctx.scale(0.82, 1.0)
        if top is None: ctx.arc(0, 0, r, 0, 2 * math.pi)
        else:
            ctx.move_to(-r, 0)
            for i in range(9): ctx.line_to(-r + i * r / 4, (-1) ** i * r * 0.12)
            ctx.arc_negative(0, 0, r, 0, math.pi) if top else ctx.arc(0, 0, r, 0, math.pi)
            ctx.close_path()
        ctx.restore()
    if open_ <= 0:
        shell(None); _fill_grad(ctx, c, -r, r)
        ctx.set_source_rgba(*rgb('#9be7ff', 0.9))
        for dx, dy, rr in ((-0.35, -0.4, 0.13), (0.3, -0.1, 0.16), (-0.2, 0.35, 0.12), (0.35, 0.5, 0.1)): ctx.arc(dx * r, dy * r, rr * r, 0, 2 * math.pi); ctx.fill()
        if crack > 0:
            ctx.set_source_rgba(*rgb('#8a6a4a')); ctx.set_line_width(r * 0.04); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
            n = int(1 + 8 * crack); ctx.move_to(-r * 0.8, 0)
            for i in range(n): ctx.line_to(-r * 0.8 + i * r * 0.2, (-1) ** i * r * 0.12)
            ctx.stroke()
    else:
        shell(False); _fill_grad(ctx, c, 0, r)
        ctx.save(); ctx.translate(60 * open_, -r * 0.9 * open_); ctx.rotate(0.6 * open_)
        ctx.push_group(); shell(True); _fill_grad(ctx, c, -r, 0); ctx.pop_group_to_source(); ctx.paint_with_alpha(1 - ease((open_ - 0.6) / 0.4))
        ctx.restore()
    ctx.restore()

def instrument(ctx, kind, x, y, s, t, hit=0.0, mouth=0.0, seed=0):
    """instrumentos con carita: tambor, xilofon, maracas, trompeta, campanita. hit 0..1 = movimiento de tocar (suave)"""
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
    if kind == 'tambor':
        shadow(ctx, 0, 190, 210, 0.15)
        c = rgb('#ff5c5c')
        rrect(ctx, -200, -120, 400, 300, 60); _fill_grad(ctx, c, -120, 180)
        ctx.set_source_rgba(*rgb('#ffd23f')); ctx.set_line_width(14); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.move_to(-195, -60)
        for i in range(9): ctx.line_to(-195 + (i + 1) * 390 / 9, -60 + (100 if i % 2 == 0 else 0))
        ctx.stroke()
        ctx.save(); ctx.scale(1, 0.32); ball(ctx, 0, -380 - 20 * hit, 200, '#fff4e0'); ctx.restore()
        face(ctx, 0, 70, 100, t, mouth=mouth, seed=seed)
        for sx in (-1, 1):   # palillos: la punta baja al parche cuando toca
            hh = hit if sx == 1 else 1 - hit
            x0, y0 = sx * 300, -330; x1, y1 = sx * 90, -175 - 70 * (1 - hh)
            ctx.set_source_rgba(*rgb('#c98a55')); ctx.set_line_width(18); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.move_to(x0, y0); ctx.line_to(x1, y1); ctx.stroke()
            ball(ctx, x1, y1, 28, '#ff9ad5')
    elif kind == 'xilofon':
        shadow(ctx, 0, 200, 260, 0.15)
        cols = ['#ff5c5c', '#ff9f1c', '#ffd23f', '#7ed957', '#4d96ff', '#b38cff']
        ctx.set_source_rgba(*rgb('#c98a55'))
        ctx.move_to(-280, -150); ctx.line_to(280, -90); ctx.line_to(280, -60); ctx.line_to(-280, -120); ctx.close_path(); ctx.fill()
        rrect(ctx, -300, 120, 600, 170, 60); _fill_grad(ctx, rgb('#e0a06a'), 120, 290)
        for i, cc in enumerate(cols):
            bx = -250 + i * 95; h = 330 - i * 32; cy = -i * 4
            kk = hit if i == int((t * 8) % 6) else 0
            rrect(ctx, bx - 38, cy - h / 2 - 8 * kk, 76, h, 20); _fill_grad(ctx, rgb(cc), cy - h / 2, cy + h / 2)
            ctx.set_source_rgba(1, 1, 1, 0.8); ctx.arc(bx, cy - h / 2 + 30, 8, 0, 2 * math.pi); ctx.fill(); ctx.arc(bx, cy + h / 2 - 30, 8, 0, 2 * math.pi); ctx.fill()
        face(ctx, 0, 205, 80, t, mouth=mouth, seed=seed)
        ctx.save(); ctx.translate(200, -230); ctx.rotate(-0.4 + 0.5 * hit)   # baqueta
        ctx.set_source_rgba(*rgb('#c98a55')); ctx.set_line_width(14); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.move_to(0, 0); ctx.line_to(-140, 120); ctx.stroke()
        ball(ctx, -140, 120, 28, '#ff9ad5'); ctx.restore()
    elif kind == 'maracas':
        for sx, cc in ((-1, '#ff9f1c'), (1, '#7ed957')):
            a = sx * 0.35 + 0.25 * hit * math.sin(t * 18 + sx)
            ctx.save(); ctx.translate(sx * 150, 160); ctx.rotate(a)
            shadow(ctx, 0, 60, 90, 0.12)
            ctx.set_source_rgba(*rgb('#c98a55')); rrect(ctx, -22, -150, 44, 190, 20); ctx.fill()
            ball(ctx, 0, -280, 150, cc)
            ctx.set_source_rgba(1, 1, 1, 0.85)
            for k in range(5): ctx.arc(-90 + k * 45, -200 - 25 * math.sin(k), 11, 0, 2 * math.pi); ctx.fill()
            face(ctx, 0, -300, 115, t, mouth=mouth, seed=seed + (sx > 0))
            ctx.restore()
    elif kind == 'trompeta':
        c = rgb('#ffc93c')
        ctx.save(); ctx.rotate(-0.12)
        rrect(ctx, -330, -32, 380, 64, 32); _fill_grad(ctx, c, -32, 32)
        ball(ctx, -340, 0, 34, darker(c, 0.1))
        for k in range(3): ctx.set_source_rgba(*darker(c, 0.15)); rrect(ctx, -220 + k * 62, -110, 36, 80, 14); ctx.fill(); ball(ctx, -202 + k * 62, -118, 26, '#ffe9a8')
        ctx.move_to(30, -32); ctx.curve_to(110, -40, 140, -150, 170, -175); ctx.line_to(170, 175); ctx.curve_to(140, 150, 110, 40, 30, 32); ctx.close_path(); _fill_grad(ctx, c, -175, 175)
        ctx.restore()
        k = 1 + 0.05 * hit
        ctx.save(); ctx.translate(195, -24); ctx.scale(0.55 * k, 1.0 * k); ball(ctx, 0, 0, 180, lighter(c, 0.1)); ctx.restore()
        face(ctx, 195, -24, 85, t, mouth=mouth, seed=seed, eye_dx=0.3)
    elif kind == 'campanita':
        sw = 0.25 * hit * math.sin(t * 7)
        ctx.save(); ctx.translate(0, -260); ctx.rotate(sw)
        ctx.set_source_rgba(*rgb('#ff5c8a')); ctx.set_line_width(18); ctx.arc(0, -10, 40, math.pi, 2 * math.pi); ctx.stroke()
        ball(ctx, 0, 420, 50, '#ffb3c6')
        ctx.move_to(-230, 380); ctx.curve_to(-200, 300, -190, 60, -150, 20); ctx.curve_to(-80, -40, 80, -40, 150, 20)
        ctx.curve_to(190, 60, 200, 300, 230, 380); ctx.curve_to(120, 420, -120, 420, -230, 380); ctx.close_path(); _fill_grad(ctx, rgb('#ffd23f'), -40, 400)
        ctx.set_source_rgba(*rgb('#ff5c8a')); ctx.move_to(-220, 340); ctx.curve_to(-110, 375, 110, 375, 220, 340); ctx.set_line_width(22); ctx.stroke()
        face(ctx, 0, 200, 110, t, mouth=mouth, seed=seed)
        ctx.restore()
    ctx.restore()

def umbrella(ctx, x, y, r, color='#ff7aa8', tilt=0.0):
    """paraguas abierto; (x, y) = punta de arriba"""
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt)
    ctx.set_source_rgba(*rgb('#8a6a8a')); ctx.set_line_width(r * 0.06); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.move_to(0, 0); ctx.line_to(0, r * 1.35); ctx.arc_negative(-r * 0.14, r * 1.35, r * 0.14, 0, math.pi); ctx.stroke()
    ctx.move_to(-r, r * 0.55); ctx.curve_to(-r, -r * 0.05, -r * 0.4, -r * 0.05 + 0, 0, -r * 0.05)
    ctx.curve_to(r * 0.4, -r * 0.05, r, -r * 0.05, r, r * 0.55)
    for i in range(4): ctx.curve_to(r - (i + 0.5) * r / 2, r * 0.38, r - (i + 0.5) * r / 2, r * 0.38, r - (i + 1) * r / 2, r * 0.55)
    ctx.close_path(); _fill_grad(ctx, rgb(color), -r * 0.05, r * 0.55)
    ctx.set_source_rgba(1, 1, 1, 0.35)
    for sx in (-0.5, 0.5): ctx.move_to(0, -r * 0.03); ctx.curve_to(sx * r * 0.6, r * 0.1, sx * r * 1.0, r * 0.3, sx * r, r * 0.5); ctx.set_line_width(r * 0.04); ctx.stroke()
    ctx.restore()

def raindrop(ctx, x, y, r, a=1.0, color='#4da8ff'):
    ctx.set_source_rgba(*rgb(color, a)); ctx.move_to(x, y - r * 1.6); ctx.curve_to(x + r * 0.4, y - r * 0.8, x + r, y - r * 0.2, x + r, y + r * 0.2)
    ctx.arc(x, y + r * 0.2, r, 0, math.pi); ctx.curve_to(x - r, y - r * 0.2, x - r * 0.4, y - r * 0.8, x, y - r * 1.6); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.6 * a); ctx.arc(x - r * 0.35, y + r * 0.05, r * 0.22, 0, 2 * math.pi); ctx.fill()

def puddle(ctx, x, y, w, t, ripple=-1.0, color='#7cc6fe'):
    """charco ovalado; ripple = segundos desde el último salto (anillos suaves)"""
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.25); ball(ctx, 0, 0, w, color); ctx.restore()
    if 0 <= ripple < 1.2:
        k = ease(ripple / 1.2)
        for j in (0, 1):
            kk = clamp(k - j * 0.25)
            ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.25); ctx.set_source_rgba(1, 1, 1, 0.7 * (1 - kk)); ctx.set_line_width(14)
            ctx.arc(0, 0, w * (0.3 + 0.6 * kk), 0, 2 * math.pi); ctx.restore(); ctx.stroke()

def rainbow(ctx, x, y, R, k=1.0, a=1.0):
    """arcoíris que crece de izquierda a derecha (k 0..1)"""
    cols = ['#ff6b6b', '#ffa94d', '#ffd93d', '#7ed957', '#4dabf7', '#9775fa']
    ctx.set_line_width(R * 0.09); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i, cc in enumerate(cols):
        ctx.set_source_rgba(*rgb(cc, 0.92 * a)); ctx.arc(x, y, R - i * R * 0.09, math.pi, math.pi + math.pi * max(0.001, k)); ctx.stroke()

def rain_cloud(ctx, x, y, s, t, mouth=0.0, color='#ffffff', seed=0):
    """nube con carita (llueve de ella)"""
    c = rgb(color)
    for dx, dy, r in ((-150, 20, 105), (0, -50, 150), (150, 15, 110), (60, 60, 100), (-70, 60, 100)): ball(ctx, x + dx * s, y + dy * s, r * s, c, shade=False)
    face(ctx, x, y + 10 * s, 110 * s, t, mouth=mouth, seed=seed)

def bathtub(ctx, x, y, s, t, front=True):
    """bañera con patitas; front=False dibuja el agua de atrás, front=True el frente (dibujar al personaje en el medio)"""
    if not front:
        ctx.set_source_rgba(*rgb('#bfe8ff')); ctx.save(); ctx.translate(x, y - 150 * s); ctx.scale(1, 0.2); ctx.arc(0, 0, 400 * s, 0, 2 * math.pi); ctx.restore(); ctx.fill()
        return
    for sx in (-1, 1):
        ctx.set_source_rgba(*rgb('#ffb703')); ctx.arc(x + sx * 300 * s, y + 175 * s, 38 * s, 0, 2 * math.pi); ctx.fill()
    ctx.move_to(x - 430 * s, y - 150 * s); ctx.line_to(x + 430 * s, y - 150 * s); ctx.curve_to(x + 420 * s, y + 120 * s, x + 330 * s, y + 175 * s, x + 220 * s, y + 175 * s)
    ctx.line_to(x - 220 * s, y + 175 * s); ctx.curve_to(x - 330 * s, y + 175 * s, x - 420 * s, y + 120 * s, x - 430 * s, y - 150 * s); ctx.close_path()
    _fill_grad(ctx, rgb('#ffffff'), y - 150 * s, y + 175 * s)
    rrect(ctx, x - 450 * s, y - 175 * s, 900 * s, 50 * s, 25 * s); ctx.set_source_rgba(*rgb('#f4f8ff')); ctx.fill()
    ctx.set_source_rgba(*rgb('#7cc6fe', 0.6))
    for i in range(5): ctx.arc(x - 250 * s + i * 125 * s, y + 20 * s, 18 * s, 0, 2 * math.pi); ctx.fill()

def foam(ctx, x, y, s, n=7, seed=0, a=1.0):
    """montoncito de espuma"""
    for i in range(n):
        ang = i * 2.4 + seed; rr = 60 * s * (0.6 + 0.4 * ((i * 0.618 + seed) % 1))
        ctx.set_source_rgba(1, 1, 1, 0.95 * a); ctx.arc(x + math.cos(ang) * 70 * s * (i / n), y + math.sin(ang) * 30 * s * (i / n) - 10 * s * (i % 3), rr, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(0.8, 0.92, 1, 0.5 * a); ctx.arc(x + math.cos(ang) * 70 * s * (i / n) + rr * 0.3, y + math.sin(ang) * 30 * s * (i / n) - 10 * s * (i % 3) + rr * 0.3, rr * 0.3, 0, 2 * math.pi); ctx.fill()

def droplets(ctx, x, y, t0, t, n=7, spread=260, color='#7cc6fe', seed=0):
    """salpicadura suave: gotitas que saltan en arco y caen (sin destello)"""
    a = t - t0
    if a < 0 or a > 1.1: return
    for i in range(n):
        ang = -math.pi / 2 + (i / (n - 1) - 0.5) * 2.2; v = spread * (0.8 + 0.4 * ((i * 0.37 + seed) % 1))
        px = x + math.cos(ang) * v * a * 1.4; py = y + math.sin(ang) * v * a * 1.6 + 500 * a * a
        raindrop(ctx, px, py, 16, (1 - ease((a - 0.6) / 0.5)), color)


# ------------------------------------------------------------------ piezas nuevas (2026-12-14): mar, selva, mañana, granja
def _blob(ctx, x, y, rx, ry, c):
    ctx.save(); ctx.translate(x, y); ctx.scale(rx / ry, 1); ball(ctx, 0, 0, ry, c); ctx.restore()

def seaweed(ctx, x, y, h, t, color='#3ccf8e', seed=0):
    """alga que se mece despacito (y = base)"""
    c = rgb(color); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(26)
    ctx.set_source_rgba(*c); ctx.move_to(x, y)
    n = 6
    for i in range(1, n + 1):
        k = i / n; ctx.line_to(x + 28 * math.sin(t * 1.2 + seed + k * 3) * k, y - h * k)
    ctx.stroke()

def fish(ctx, x, y, r, t, color='#ff9f43', mouth=0.0, seed=0, d=1):
    """pececito redondo; d=1 mira a la derecha, d=-1 a la izquierda"""
    c = rgb(color); ctx.save(); ctx.translate(x, y); ctx.scale(d, 1)
    w = math.sin(t * 5 + seed) * 0.25
    ctx.save(); ctx.translate(-r * 0.95, 0); ctx.rotate(w)
    ctx.move_to(0, 0); ctx.curve_to(-r * 0.4, -r * 0.2, -r * 0.7, -r * 0.75, -r * 0.75, -r * 0.6); ctx.curve_to(-r * 0.55, -r * 0.1, -r * 0.55, r * 0.1, -r * 0.75, r * 0.6)
    ctx.curve_to(-r * 0.7, r * 0.75, -r * 0.4, r * 0.2, 0, 0); ctx.set_source_rgba(*darker(c, 0.08)); ctx.fill(); ctx.restore()
    ctx.set_source_rgba(*darker(c, 0.12)); ctx.move_to(-r * 0.3, -r * 0.75); ctx.curve_to(-r * 0.1, -r * 1.15, r * 0.3, -r * 1.05, r * 0.35, -r * 0.7); ctx.close_path(); ctx.fill()
    _blob(ctx, 0, 0, r * 1.15, r * 0.9, c)
    ctx.save(); ctx.translate(-r * 0.45, r * 0.4); ctx.rotate(0.6 + 0.3 * math.sin(t * 4 + seed)); ctx.scale(1, 0.5)
    ctx.set_source_rgba(*lighter(c, 0.25)); ctx.arc(0, 0, r * 0.25, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.save(); ctx.scale(d, 1); face(ctx, d * r * 0.42, -r * 0.1, r * 0.6, t, mouth=mouth, seed=seed); ctx.restore()
    ctx.restore()

def octopus(ctx, x, y, r, t, color='#c77dff', mouth=0.0, seed=0, dance=0.0):
    c = rgb(color); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(6):
        bx = x + (i - 2.5) * r * 0.34; ph = t * (2.2 + 2 * dance) + i * 0.9
        ctx.set_line_width(r * 0.24); ctx.set_source_rgba(*darker(c, 0.06)); ctx.move_to(bx, y + r * 0.5)
        for j in range(1, 7):
            k = j / 6; ctx.line_to(bx + (i - 2.5) * r * 0.12 * k + r * (0.18 + 0.2 * dance) * math.sin(ph + k * 3), y + r * 0.5 + r * 0.95 * k)
        ctx.stroke()
        ctx.set_source_rgba(*lighter(c, 0.4)); ctx.arc(bx + (i - 2.5) * r * 0.1 + r * 0.18 * math.sin(ph + 1.5), y + r * 1.0, r * 0.05, 0, 2 * math.pi); ctx.fill()
    _blob(ctx, x, y, r * 1.0, r * 0.95, c)
    ctx.set_source_rgba(*lighter(c, 0.3))
    for dx, dy, rr in ((-0.45, -0.55, 0.1), (0.35, -0.65, 0.08), (0.6, -0.3, 0.06)): ctx.arc(x + dx * r, y + dy * r, rr * r, 0, 2 * math.pi); ctx.fill()
    face(ctx, x, y + r * 0.1, r * 0.85, t, mouth=mouth, seed=seed)

def turtle(ctx, x, y, r, t, mouth=0.0, seed=0, d=1):
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1)
    sk = rgb('#9be07a'); sh = rgb('#3fae5a')
    for fx, fy, ph in ((-0.65, 0.45, 0), (0.55, 0.5, 1.6), (-0.4, -0.35, 3.1), (0.5, -0.4, 4.4)):   # aletas
        ctx.save(); ctx.translate(fx * r, fy * r); ctx.rotate(0.5 * math.sin(t * 2.4 + ph) + (0.6 if fx > 0 else -0.6)); ctx.scale(1, 0.45)
        ctx.set_source_rgba(*sk); ctx.arc(0, 0, r * 0.38, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.save(); ctx.translate(r * 1.05, -r * 0.1); ball(ctx, 0, 0, r * 0.48, sk); ctx.scale(d, 1); face(ctx, 0, 0, r * 0.45, t, mouth=mouth, seed=seed); ctx.restore()
    _blob(ctx, 0, 0, r * 1.0, r * 0.75, sh)
    ctx.set_source_rgba(*lighter(sh, 0.35))
    for dx, dy, rr in ((0, -0.1, 0.28), (-0.5, 0.05, 0.2), (0.5, 0.05, 0.2), (-0.25, -0.45, 0.16), (0.25, -0.45, 0.16)):
        ctx.arc(dx * r, dy * r, rr * r, 0, 2 * math.pi); ctx.fill()
    ctx.restore()

def crab(ctx, x, y, r, t, mouth=0.0, seed=0, claw=0.0):
    """cangrejo; claw 0..1 abre/cierra las pinzas"""
    c = rgb('#ff6b5e'); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(r * 0.12); ctx.set_source_rgba(*darker(c, 0.1))
    for sx in (-1, 1):
        for i in range(3):
            a = 0.3 + i * 0.35; ctx.move_to(x + sx * r * 0.7, y + r * 0.2 + i * r * 0.12)
            ctx.line_to(x + sx * r * (1.25 + 0.05 * math.sin(t * 6 + i)), y + r * (0.45 + i * 0.22)); ctx.stroke()
    for sx in (-1, 1):   # brazos y pinzas
        ctx.set_line_width(r * 0.16); ctx.move_to(x + sx * r * 0.8, y - r * 0.1); ctx.line_to(x + sx * r * 1.15, y - r * 0.65); ctx.stroke()
        px, py = x + sx * r * 1.2, y - r * 0.85; o = 0.25 + 0.55 * claw
        ctx.set_source_rgba(*c); ctx.move_to(px, py); ctx.arc(px, py, r * 0.38, -math.pi / 2 + o, 1.5 * math.pi - o); ctx.close_path(); ctx.fill()
        ctx.set_source_rgba(*darker(c, 0.1))
    for sx in (-1, 1):   # ojitos en palitos
        ctx.set_line_width(r * 0.08); ctx.move_to(x + sx * r * 0.3, y - r * 0.5); ctx.line_to(x + sx * r * 0.35, y - r * 0.95); ctx.stroke()
    _blob(ctx, x, y, r * 1.0, r * 0.72, c)
    face(ctx, x, y - r * 0.05, r * 0.8, t, mouth=mouth, seed=seed)

def whale(ctx, x, y, r, t, mouth=0.0, seed=0, spout=-1.0, d=1):
    """ballena grande y simpática; spout = segundos desde que tira agua (negativo = nada)"""
    c = rgb('#5b8def'); ctx.save(); ctx.translate(x, y); ctx.scale(d, 1)
    ctx.save(); ctx.translate(-r * 1.35, -r * 0.2); ctx.rotate(-0.5 + 0.15 * math.sin(t * 1.6))
    ctx.set_source_rgba(*darker(c, 0.06))
    for sy in (-1, 1): ctx.save(); ctx.translate(-r * 0.3, sy * r * 0.22); ctx.rotate(sy * 0.5); ctx.scale(1, 0.45); ctx.arc(0, 0, r * 0.42, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.restore()
    _blob(ctx, 0, 0, r * 1.5, r * 0.95, c)
    ctx.save(); ctx.translate(r * 0.1, r * 0.45); ctx.scale(1.25, 0.45); ctx.set_source_rgba(*rgb('#dbe8ff')); ctx.arc(0, 0, r * 0.95, 0, math.pi); ctx.fill(); ctx.restore()
    ctx.save(); ctx.translate(r * 0.2, r * 0.5); ctx.rotate(0.5 + 0.2 * math.sin(t * 2)); ctx.scale(1, 0.4); ctx.set_source_rgba(*darker(c, 0.1)); ctx.arc(0, 0, r * 0.35, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.save(); ctx.scale(d, 1); face(ctx, d * r * 0.55, -r * 0.05, r * 0.65, t, mouth=mouth, seed=seed); ctx.restore()
    if spout >= 0:
        k = ease(spout / 0.6) * (1 - ease((spout - 2.2) / 0.8))
        if k > 0:
            sx0, sy0 = r * 0.2, -r * 0.9
            for i in range(9):
                a = -math.pi / 2 + (i - 4) * 0.22; L = r * 1.1 * k * (0.75 + 0.25 * math.sin(t * 6 + i))
                ctx.set_source_rgba(*rgb('#bfe6ff', 0.9)); ctx.arc(sx0 + math.cos(a) * L, sy0 + math.sin(a) * L, r * 0.11, 0, 2 * math.pi); ctx.fill()
            ctx.set_source_rgba(*rgb('#bfe6ff', 0.85)); ctx.move_to(sx0 - r * 0.08, sy0); ctx.line_to(sx0, sy0 - r * 1.0 * k); ctx.line_to(sx0 + r * 0.08, sy0); ctx.close_path(); ctx.fill()
    ctx.restore()

def leaf(ctx, x, y, s, rot=0.0, color='#3dbb5c'):
    """hoja grande de la selva (base en x, y)"""
    c = rgb(color); ctx.save(); ctx.translate(x, y); ctx.rotate(rot)
    ctx.move_to(0, 0); ctx.curve_to(-s * 0.55, -s * 0.25, -s * 0.5, -s * 0.85, 0, -s * 1.15); ctx.curve_to(s * 0.5, -s * 0.85, s * 0.55, -s * 0.25, 0, 0)
    g = cairo.LinearGradient(-s * 0.5, 0, s * 0.5, -s); g.add_color_stop_rgba(0, *darker(c, 0.1)); g.add_color_stop_rgba(1, *lighter(c, 0.2)); ctx.set_source(g); ctx.fill()
    ctx.set_source_rgba(*lighter(c, 0.35)); ctx.set_line_width(s * 0.03); ctx.move_to(0, 0); ctx.curve_to(s * 0.04, -s * 0.4, 0, -s * 0.8, 0, -s * 1.05); ctx.stroke()
    ctx.restore()

def lion(ctx, x, y, r, t, mouth=0.0, seed=0):
    m = rgb('#e8913a'); b = rgb('#ffcf5c')
    shadow(ctx, x, y + r * 1.15, r)
    for i in range(16):
        a = i / 16 * 2 * math.pi + 0.05 * math.sin(t * 2 + i)
        ball(ctx, x + math.cos(a) * r * 0.98, y + math.sin(a) * r * 0.98, r * 0.32, m)
    for sx in (-1, 1): ball(ctx, x + sx * r * 0.62, y - r * 0.68, r * 0.2, b)
    ball(ctx, x, y, r * 0.92, b)
    face(ctx, x, y - r * 0.08, r * 0.85, t, mouth=0, seed=seed, cheeks=True)
    ctx.set_source_rgba(*rgb('#fff1cf')); ctx.save(); ctx.translate(x, y + r * 0.28); ctx.scale(1.3, 0.8); ctx.arc(0, 0, r * 0.25, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ctx.set_source_rgba(*rgb('#8a4b2a')); ctx.move_to(x - r * 0.1, y + r * 0.13); ctx.line_to(x + r * 0.1, y + r * 0.13); ctx.line_to(x, y + r * 0.24); ctx.close_path(); ctx.fill()
    if mouth > 0.02:
        ctx.save(); ctx.translate(x, y + r * 0.38); ctx.scale(1, 0.5 + mouth); ctx.set_source_rgba(0.45, 0.1, 0.18, 1); ctx.arc(0, 0, r * 0.08, 0, 2 * math.pi); ctx.fill(); ctx.restore()

def monkey(ctx, x, y, r, t, mouth=0.0, seed=0, arms=0.0):
    c = rgb('#a8714a'); p = rgb('#f6d3b0')
    shadow(ctx, x, y + r * 1.0, r * 0.85)
    for sx in (-1, 1):   # brazos (arms=1 arriba)
        ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(r * 0.22); ctx.set_source_rgba(*darker(c, 0.05))
        a = 0.6 - 2.0 * arms * (0.8 + 0.2 * math.sin(t * 5 + sx))
        ctx.move_to(x + sx * r * 0.75, y + r * 0.2); ctx.line_to(x + sx * (r * 0.75 + r * 0.6 * math.cos(a)), y + r * 0.2 + r * 0.6 * math.sin(a)); ctx.stroke()
        ball(ctx, x + sx * r * 0.98, y - r * 0.05, r * 0.3, c); ctx.set_source_rgba(*p); ctx.arc(x + sx * r * 0.98, y - r * 0.05, r * 0.17, 0, 2 * math.pi); ctx.fill()
    ball(ctx, x, y, r * 0.9, c)
    ctx.set_source_rgba(*p); ctx.save(); ctx.translate(x, y + r * 0.12); ctx.scale(1.15, 0.95); ctx.arc(0, 0, r * 0.6, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    for sx in (-1, 1): ctx.save(); ctx.translate(x + sx * r * 0.22, y - r * 0.32); ctx.scale(1, 1.1); ctx.arc(0, 0, r * 0.3, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    face(ctx, x, y - r * 0.02, r * 0.8, t, mouth=mouth, seed=seed)

def elephant(ctx, x, y, r, t, mouth=0.0, seed=0, trunk=0.0):
    """elefante; trunk 0 = trompa abajo, 1 = trompa arriba (¡pruuu!)"""
    c = rgb('#a9b8dc')
    shadow(ctx, x, y + r * 1.05, r)
    for sx in (-1, 1):
        ctx.save(); ctx.translate(x + sx * r * 0.95, y - r * 0.05); ctx.rotate(sx * 0.1 * math.sin(t * 2 + seed)); ctx.scale(0.75, 1)
        ball(ctx, 0, 0, r * 0.65, c); ctx.set_source_rgba(*rgb('#f7c0d0')); ctx.arc(0, 0, r * 0.42, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    ball(ctx, x, y, r, c)
    face(ctx, x, y - r * 0.15, r * 0.95, t, mouth=0, seed=seed)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_source_rgba(*darker(c, 0.04)); ctx.set_line_width(r * 0.3)
    k = ease(trunk); sx0, sy0 = x, y + r * 0.22
    ex, ey = x + r * (0.1 + 1.0 * k), y + r * (1.05 - 1.45 * k)
    ctx.move_to(sx0, sy0); ctx.curve_to(x, y + r * 0.75, x + r * (0.05 + 0.85 * k), y + r * (0.9 - 0.1 * k), ex, ey); ctx.stroke()
    ctx.set_source_rgba(*darker(c, 0.2)); ctx.arc(ex, ey, r * 0.07, 0, 2 * math.pi); ctx.fill()
    if mouth > 0.02:
        ctx.save(); ctx.translate(x - r * 0.28, y + r * 0.4); ctx.scale(1, 0.5 + mouth); ctx.set_source_rgba(0.45, 0.1, 0.18, 1); ctx.arc(0, 0, r * 0.08, 0, 2 * math.pi); ctx.fill(); ctx.restore()

def giraffe(ctx, x, y, r, t, mouth=0.0, seed=0, neck=1.0):
    """jirafa: (x, y) es la cabeza; el cuello baja hasta abajo de la pantalla. neck = largo (en múltiplos de r*4)"""
    c = rgb('#ffd35c'); sp = rgb('#e39b3c')
    L = r * 4 * neck + 600
    ctx.set_source_rgba(*c); rrect(ctx, x - r * 0.42, y, r * 0.84, L, r * 0.3); ctx.fill()
    ctx.set_source_rgba(*sp)
    for i in range(int(L / (r * 0.7)) + 1):
        yy = y + r * 0.6 + i * r * 0.7; xx = x + (r * 0.15 if i % 2 else -r * 0.15)
        ctx.save(); ctx.translate(xx, yy); ctx.scale(1.2, 0.8); ctx.arc(0, 0, r * 0.13, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    for sx in (-1, 1):
        ctx.set_line_width(r * 0.1); ctx.set_source_rgba(*darker(c, 0.15)); ctx.move_to(x + sx * r * 0.3, y - r * 0.6); ctx.line_to(x + sx * r * 0.38, y - r * 1.05); ctx.stroke()
        ball(ctx, x + sx * r * 0.38, y - r * 1.08, r * 0.12, sp)
        ctx.save(); ctx.translate(x + sx * r * 0.85, y - r * 0.4); ctx.rotate(sx * 0.4); ctx.scale(1, 0.5); ball(ctx, 0, 0, r * 0.25, c); ctx.restore()
    ball(ctx, x, y, r * 0.85, c)
    ctx.set_source_rgba(*sp)
    for dx, dy in ((-0.5, -0.45), (0.55, -0.35)): ctx.arc(x + dx * r, y + dy * r, r * 0.1, 0, 2 * math.pi); ctx.fill()
    face(ctx, x, y - r * 0.05, r * 0.8, t, mouth=mouth, seed=seed)

def parrot(ctx, x, y, r, t, mouth=0.0, seed=0, wave=0.0):
    for i, col in enumerate(('#3a86ff', '#ffd23f', '#2ec27e')):
        ctx.save(); ctx.translate(x - r * 0.1 + i * r * 0.1, y + r * 0.6); ctx.rotate(0.25 - i * 0.25 + 0.05 * math.sin(t * 2)); ctx.scale(0.3, 1)
        ctx.set_source_rgba(*rgb(col)); ctx.arc(0, r * 0.6, r * 0.6, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    critter(ctx, 'pollito', x, y, r, t, mouth=mouth, color='#ff5a5f', seed=seed, wave=wave, floor=False)

def bed(ctx, x, y, w, part='back', color='#ff9ec4'):
    """cama: part='back' (respaldo y colchón, antes del personaje) o 'blanket' (frazada, después); (x, y) = centro del colchón"""
    if part == 'back':
        ctx.set_source_rgba(*rgb('#c98b5a')); rrect(ctx, x - w / 2 - 20, y - 260, 70, 330, 30); ctx.fill(); rrect(ctx, x + w / 2 - 50, y - 120, 70, 190, 30); ctx.fill()
        ctx.set_source_rgba(*rgb('#ffffff')); rrect(ctx, x - w / 2 + 30, y - 40, w - 60, 90, 40); ctx.fill()
        ctx.set_source_rgba(*rgb('#c98b5a')); rrect(ctx, x - w / 2, y + 40, w, 70, 25); ctx.fill()
    else:
        c = rgb(color); rrect(ctx, x - w / 2 + 50, y - 80, w - 100, 150, 50); _fill_grad(ctx, c, y - 80, y + 70)
        ctx.set_source_rgba(1, 1, 1, 0.45)
        for i in range(5): ctx.arc(x - w / 2 + 110 + i * (w - 220) / 4, y, 16, 0, 2 * math.pi); ctx.fill()

def cup(ctx, x, y, s, color='#7cc6fe', steam=0.0, t=0):
    c = rgb(color)
    ctx.set_line_width(s * 0.12); ctx.set_source_rgba(*darker(c, 0.1)); ctx.arc(x + s * 0.55, y, s * 0.28, -1.3, 1.3); ctx.stroke()
    rrect(ctx, x - s * 0.55, y - s * 0.55, s * 1.1, s * 1.1, s * 0.25); _fill_grad(ctx, c, y - s * 0.5, y + s * 0.5)
    ctx.set_source_rgba(*rgb('#fffdf5')); ctx.save(); ctx.translate(x, y - s * 0.5); ctx.scale(1, 0.25); ctx.arc(0, 0, s * 0.5, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    shape(ctx, 'corazon', x, y + s * 0.05, s * 0.2, '#ff7aa8', faced=False)

def striped_ball(ctx, x, y, r, t, c1='#ff6b6b', c2='#ffffff', spin=0.0):
    ball(ctx, x, y, r, c1)
    ctx.save(); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.clip()
    ctx.translate(x, y); ctx.rotate(spin); ctx.set_source_rgba(*rgb(c2, 0.9)); ctx.rectangle(-r, -r * 0.18, 2 * r, r * 0.36); ctx.fill()
    ctx.set_source_rgba(*rgb('#ffd23f', 0.9)); ctx.rectangle(-r * 0.18, -r, r * 0.36, 2 * r); ctx.fill()
    ctx.restore()

def corn(ctx, x, y, r):
    ctx.save(); ctx.translate(x, y); ctx.scale(0.8, 1); ball(ctx, 0, 0, r, rgb('#ffcc33')); ctx.restore()

def snowflake(ctx, x, y, r, a=1.0, color='#ffffff'):
    ctx.set_source_rgba(*rgb(color, a)); ctx.set_line_width(r * 0.18); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(3):
        an = i * math.pi / 3; ctx.move_to(x - r * math.cos(an), y - r * math.sin(an)); ctx.line_to(x + r * math.cos(an), y + r * math.sin(an)); ctx.stroke()

def bubble_helmet(ctx, x, y, r):
    """casco-burbuja transparente (para ir abajo del agua)"""
    ctx.set_source_rgba(1, 1, 1, 0.16); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.fill()
    ctx.set_source_rgba(1, 1, 1, 0.75); ctx.set_line_width(r * 0.04); ctx.arc(x, y, r, 0, 2 * math.pi); ctx.stroke()
    ctx.set_line_width(r * 0.07); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.arc(x, y, r * 0.8, math.pi * 1.1, math.pi * 1.4); ctx.stroke()

def heart(ctx, x, y, r, a=1.0, color='#ff6b9a'):
    ctx.save(); ctx.push_group(); shape(ctx, 'corazon', x, y, r, color, faced=False); ctx.pop_group_to_source(); ctx.paint_with_alpha(a); ctx.restore()


# ------------------------------------------------------------------ piezas nuevas (2026-12-14, tanda B): parque, jardín, cuerpo, clima, globos
def tree(ctx, x, y, s, t, color='#5cc36b', seed=0):
    """árbol redondo (y = base del tronco)"""
    ctx.set_source_rgba(*rgb('#a0724a')); rrect(ctx, x - 32 * s, y - 260 * s, 64 * s, 260 * s, 20 * s); ctx.fill()
    sw = 6 * s * math.sin(t * 0.7 + seed)
    for dx, dy, r in ((-90, -300, 120), (90, -310, 115), (0, -410, 140), (-40, -250, 100), (60, -240, 95)):
        ball(ctx, x + dx * s + sw, y + dy * s, r * s, color)

def swing_frame(ctx, x, y, w, h, color='#ff7aa8'):
    """estructura de la hamaca: (x, y) = centro del travesaño de arriba; patas hasta y+h"""
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_source_rgba(*rgb(color)); ctx.set_line_width(34)
    for sx in (-1, 1):
        ctx.move_to(x + sx * w / 2, y); ctx.line_to(x + sx * (w / 2 + 110), y + h); ctx.stroke()
        ctx.move_to(x + sx * w / 2, y); ctx.line_to(x + sx * (w / 2 - 110), y + h); ctx.stroke()
    ctx.set_line_width(40); ctx.set_source_rgba(*darker(rgb(color), 0.12)); ctx.move_to(x - w / 2 - 20, y); ctx.line_to(x + w / 2 + 20, y); ctx.stroke()

def swing_seat(ctx, px, py, L, ang, color='#ffd23f'):
    """cadenas + asiento colgando del punto (px, py), ángulo ang (rad). Devuelve (x, y) del asiento"""
    sx, sy = px + L * math.sin(ang), py + L * math.cos(ang)
    ctx.set_source_rgba(*rgb('#8a7f99')); ctx.set_line_width(9)
    for d in (-70, 70):
        ctx.move_to(px + d, py); ctx.line_to(sx + d * math.cos(ang), sy - d * math.sin(ang)); ctx.stroke()
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(-ang); rrect(ctx, -105, -14, 210, 34, 16); _fill_grad(ctx, rgb(color), -14, 20); ctx.restore()
    return sx, sy

def slide(ctx, x, y, s, color='#4dabf7'):
    """tobogán: (x, y) = punto de abajo del tobogán (salida, sobre el piso). Escalera a la izquierda."""
    top = (x - 470 * s, y - 520 * s)
    # escalera
    ctx.set_source_rgba(*rgb('#ff9f43')); ctx.set_line_width(26 * s); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for dx in (-90, 0):
        ctx.move_to(top[0] + dx * s - 60 * s, top[1]); ctx.line_to(top[0] + dx * s - 140 * s, y); ctx.stroke()
    ctx.set_line_width(16 * s)
    for i in range(1, 6):
        k = i / 6; yy = top[1] + (y - top[1]) * k; xx = top[0] - 60 * s - 80 * s * k
        ctx.move_to(xx - 90 * s, yy); ctx.line_to(xx, yy); ctx.stroke()
    # plataforma
    ctx.set_source_rgba(*rgb('#ff9f43')); rrect(ctx, top[0] - 170 * s, top[1] - 20 * s, 210 * s, 40 * s, 18 * s); ctx.fill()
    # rampa curva
    ctx.move_to(top[0], top[1] - 30 * s); ctx.curve_to(top[0] + 250 * s, top[1] + 20 * s, x - 200 * s, y - 110 * s, x + 30 * s, y - 70 * s)
    ctx.line_to(x + 30 * s, y - 20 * s); ctx.curve_to(x - 220 * s, y - 50 * s, top[0] + 230 * s, top[1] + 90 * s, top[0], top[1] + 30 * s); ctx.close_path()
    _fill_grad(ctx, rgb(color), top[1], y)
    ctx.set_source_rgba(1, 1, 1, 0.45); ctx.set_line_width(10 * s)
    ctx.move_to(top[0] + 10 * s, top[1] - 12 * s); ctx.curve_to(top[0] + 250 * s, top[1] + 35 * s, x - 200 * s, y - 95 * s, x + 20 * s, y - 55 * s); ctx.stroke()

def slide_pos(x, y, s, k):
    """posición sobre la rampa del tobogán (k 0 = arriba, 1 = abajo)"""
    top = (x - 470 * s, y - 520 * s)
    p0, p1, p2, p3 = (top[0], top[1] - 30 * s), (top[0] + 250 * s, top[1] + 20 * s), (x - 200 * s, y - 110 * s), (x + 30 * s, y - 70 * s)
    u = 1 - k
    return (u ** 3 * p0[0] + 3 * u * u * k * p1[0] + 3 * u * k * k * p2[0] + k ** 3 * p3[0],
            u ** 3 * p0[1] + 3 * u * u * k * p1[1] + 3 * u * k * k * p2[1] + k ** 3 * p3[1])

def seesaw(ctx, x, y, L, ang, color='#7ed957'):
    """sube y baja: (x, y) = punta del soporte; devuelve los dos extremos de la tabla [(xi, yi), (xd, yd)]"""
    ctx.set_source_rgba(*rgb('#ff7aa8')); ctx.move_to(x, y - 10); ctx.line_to(x + 80, y + 150); ctx.line_to(x - 80, y + 150); ctx.close_path(); ctx.fill()
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); rrect(ctx, -L / 2, -22, L, 44, 20); _fill_grad(ctx, rgb(color), -22, 22)
    ctx.set_source_rgba(*rgb('#ffd23f'))
    for sx in (-1, 1): rrect(ctx, sx * (L / 2 - 60) - 10, -80, 20, 60, 8); ctx.fill()
    ctx.restore()
    c, s_ = math.cos(ang), math.sin(ang)
    return [(x - L / 2 * c * 0.82, y - L / 2 * s_ * 0.82), (x + L / 2 * c * 0.82, y + L / 2 * s_ * 0.82)]

def sandbox(ctx, x, y, w):
    ctx.set_source_rgba(*rgb('#c98b5a')); ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.3); ctx.arc(0, 0, w, 0, 2 * math.pi); ctx.restore(); ctx.fill()
    ctx.set_source_rgba(*rgb('#ffe6a7')); ctx.save(); ctx.translate(x, y - 6); ctx.scale(1, 0.27); ctx.arc(0, 0, w - 26, 0, 2 * math.pi); ctx.restore(); ctx.fill()

def butterfly(ctx, x, y, r, t, color='#ff8fd0', color2='#ffd23f', seed=0, mouth=0.0):
    """mariposa con carita; aletea DESPACIO (0,8 aleteos por segundo)"""
    f = 0.55 + 0.45 * abs(math.cos(t * 2.5 + seed))
    for sx in (-1, 1):
        for dy, rr, c in ((-0.35, 0.75, color), (0.45, 0.5, color2)):
            ctx.save(); ctx.translate(x + sx * r * 0.7 * f, y + dy * r); ctx.scale(f, 1); ball(ctx, 0, 0, rr * r, c)
            ctx.set_source_rgba(1, 1, 1, 0.55); ctx.arc(sx * rr * r * 0.2, 0, rr * r * 0.32, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    _blob(ctx, x, y + r * 0.1, r * 0.26, r * 0.8, rgb('#7b6cf6'))
    ball(ctx, x, y - r * 0.75, r * 0.42, '#9b8cff')
    ctx.set_source_rgba(*rgb('#5b4bd6')); ctx.set_line_width(r * 0.06); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for sx in (-1, 1):
        ctx.move_to(x + sx * r * 0.12, y - r * 1.1); ctx.curve_to(x + sx * r * 0.2, y - r * 1.4, x + sx * r * 0.4, y - r * 1.5, x + sx * r * 0.45, y - r * 1.45); ctx.stroke()
        ctx.arc(x + sx * r * 0.45, y - r * 1.45, r * 0.08, 0, 2 * math.pi); ctx.fill()
    face(ctx, x, y - r * 0.75, r * 0.4, t, mouth=mouth, seed=seed)

def bee(ctx, x, y, r, t, seed=0, mouth=0.0, d=1):
    """abejita redonda y tierna (sin aguijón); d = 1 mira a la derecha, -1 a la izquierda"""
    f = 0.8 + 0.2 * math.sin(t * 7 + seed)   # alitas: se mueven suave (transparentes, sin destello)
    for dx in (-0.35, 0.05):
        ctx.save(); ctx.translate(x + dx * r * d, y - r * 0.8); ctx.scale(0.62, f); ctx.set_source_rgba(1, 1, 1, 0.75); ctx.arc(0, -r * 0.25, r * 0.48, 0, 2 * math.pi); ctx.fill()
        ctx.set_source_rgba(*rgb('#9fd3ff', 0.9)); ctx.set_line_width(5); ctx.arc(0, -r * 0.25, r * 0.48, 0, 2 * math.pi); ctx.stroke(); ctx.restore()
    ctx.save(); ctx.translate(x, y); ctx.scale(1.2, 1); ball(ctx, 0, 0, r, '#ffd23f')
    ctx.arc(0, 0, r, 0, 2 * math.pi); ctx.clip(); ctx.set_source_rgba(*rgb('#5a4646', 0.9))
    for k in (-0.2, -0.68): ctx.rectangle(d * k * r - r * 0.12, -r, r * 0.24, 2 * r); ctx.fill()
    ctx.restore()
    face(ctx, x + d * r * 0.45, y - r * 0.02, r * 0.62, t, mouth=mouth, seed=seed)
    ctx.set_source_rgba(*rgb('#5a4646')); ctx.set_line_width(r * 0.06); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for sx in (-1, 1):
        ax = x + d * r * 0.45 + sx * r * 0.2
        ctx.move_to(ax, y - r * 0.82); ctx.line_to(ax + sx * r * 0.12, y - r * 1.15); ctx.stroke(); ctx.arc(ax + sx * r * 0.12, y - r * 1.15, r * 0.08, 0, 2 * math.pi); ctx.fill()

def ladybug(ctx, x, y, r, t, seed=0, mouth=0.0, open_=0.0):
    """vaquita de San Antonio (mariquita) con carita; open_ abre las alitas"""
    if open_ > 0.01:
        for sx in (-1, 1):
            ctx.save(); ctx.translate(x + sx * r * 0.5, y - r * 0.3); ctx.rotate(sx * 0.6 * open_); ctx.scale(0.5, 1); ctx.set_source_rgba(1, 1, 1, 0.6); ctx.arc(0, -r * 0.4, r * 0.7, 0, 2 * math.pi); ctx.fill(); ctx.restore()
    shadow(ctx, x, y + r * 0.85, r * 0.9)
    ctx.save(); ctx.translate(x, y); ctx.scale(1.1, 0.85)
    for sx in (-1, 1):
        ctx.save(); ctx.rotate(sx * 0.35 * open_); ctx.arc(sx * r * 0.02, 0, r, math.pi / 2 if sx < 0 else -math.pi / 2, 1.5 * math.pi if sx < 0 else math.pi / 2); ctx.close_path(); ctx.clip()
        ball(ctx, sx * r * 0.02, 0, r, '#ff4d4d')
        ctx.set_source_rgba(*rgb('#3a2a2a'))
        for dx, dy, rr in ((0.45, -0.3, 0.17), (0.55, 0.35, 0.15), (0.22, 0.6, 0.12)): ctx.arc(sx * dx * r, dy * r, rr * r, 0, 2 * math.pi); ctx.fill()
        ctx.restore()
    ctx.set_source_rgba(*rgb('#3a2a2a')); ctx.set_line_width(r * 0.05); ctx.move_to(0, -r * 0.9); ctx.line_to(0, r * 0.95); ctx.stroke()
    ctx.restore()
    ball(ctx, x, y - r * 0.85, r * 0.55, '#ffd9c2')
    face(ctx, x, y - r * 0.85, r * 0.5, t, mouth=mouth, seed=seed)

def snail(ctx, x, y, r, t, seed=0, mouth=0.0, d=1):
    """caracol con casita espiral (y = piso)"""
    body = rgb('#b6e08a')
    ctx.save(); ctx.translate(x, y - r * 0.25); ctx.scale(1, 0.32); ball(ctx, d * r * 0.25, 0, r * 1.3, body); ctx.restore()
    hx, hy = x + d * r * 1.15, y - r * 0.75
    ctx.set_source_rgba(*body); ctx.set_line_width(r * 0.5); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.move_to(x + d * r * 0.9, y - r * 0.3); ctx.line_to(hx, hy); ctx.stroke()
    ball(ctx, hx, hy, r * 0.42, body)
    ctx.set_source_rgba(*darker(body, 0.15)); ctx.set_line_width(r * 0.07)
    for sx in (-1, 1):
        ex, ey = hx + sx * r * 0.18, hy - r * 0.7 + 0.03 * r * math.sin(t * 2 + sx)
        ctx.move_to(hx + sx * r * 0.12, hy - r * 0.3); ctx.line_to(ex, ey); ctx.stroke(); ball(ctx, ex, ey, r * 0.09, '#8cc85a')
    face(ctx, hx, hy, r * 0.4, t, mouth=mouth, seed=seed)
    sx_, sy_ = x - d * r * 0.15, y - r * 0.95
    ball(ctx, sx_, sy_, r * 0.85, '#ffb35c')
    ctx.set_source_rgba(*rgb('#d9822b')); ctx.set_line_width(r * 0.1); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(70):
        a = i * 0.16; rr = r * 0.7 * (1 - i / 75)
        px, py = sx_ + rr * math.cos(a), sy_ + rr * math.sin(a)
        if i == 0: ctx.move_to(px, py)
        else: ctx.line_to(px, py)
    ctx.stroke()

def kite(ctx, x, y, s, t, color='#ff6b6b', color2='#ffd23f', hand=None, seed=0):
    """barrilete (cometa) con cola de moñitos que flamea suave; hand = (x, y) de donde sale el hilo"""
    if hand:
        ctx.set_source_rgba(1, 1, 1, 0.9); ctx.set_line_width(4); ctx.move_to(hand[0], hand[1])
        ctx.curve_to(hand[0] + 40, hand[1] - 200, x - 120 * s, y + 260 * s, x, y + 120 * s); ctx.stroke()
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.12 * math.sin(t * 1.3 + seed))
    ctx.move_to(0, -150 * s); ctx.line_to(110 * s, -10 * s); ctx.line_to(0, 120 * s); ctx.line_to(-110 * s, -10 * s); ctx.close_path(); _fill_grad(ctx, rgb(color), -150 * s, 120 * s)
    ctx.move_to(0, -150 * s); ctx.line_to(110 * s, -10 * s); ctx.line_to(0, -10 * s); ctx.close_path(); ctx.set_source_rgba(*rgb(color2)); ctx.fill()
    ctx.move_to(0, 120 * s); ctx.line_to(-110 * s, -10 * s); ctx.line_to(0, -10 * s); ctx.close_path(); ctx.fill()
    face(ctx, 0, -10 * s, 70 * s, t, seed=seed)
    ctx.set_source_rgba(1, 1, 1, 0.9); ctx.set_line_width(4 * s); ctx.move_to(0, 120 * s)
    for i in range(1, 6): ctx.line_to(30 * s * math.sin(t * 2.2 + i * 0.9), 120 * s + i * 60 * s)
    ctx.stroke()
    for i in range(1, 6):
        bx, by = 30 * s * math.sin(t * 2.2 + i * 0.9), 120 * s + i * 60 * s
        ctx.set_source_rgba(*rgb([color2, '#7cc6fe', '#7ed957', '#c77dff', color][i - 1]))
        ctx.move_to(bx, by); ctx.line_to(bx - 22 * s, by - 14 * s); ctx.line_to(bx - 22 * s, by + 14 * s); ctx.close_path(); ctx.fill()
        ctx.move_to(bx, by); ctx.line_to(bx + 22 * s, by - 14 * s); ctx.line_to(bx + 22 * s, by + 14 * s); ctx.close_path(); ctx.fill()
    ctx.restore()

def beanie(ctx, x, y, r, color='#ff7aa8'):
    """gorrito de lana con pompón, sobre la cabeza de un personaje de radio r centrado en (x, y)"""
    c = rgb(color)
    ctx.save(); ctx.arc(x, y - r * 0.38, r * 0.92, math.pi, 2 * math.pi); ctx.close_path(); _fill_grad(ctx, c, y - r * 1.3, y - r * 0.4); ctx.restore()
    rrect(ctx, x - r * 0.98, y - r * 0.55, r * 1.96, r * 0.26, r * 0.12); ctx.set_source_rgba(*lighter(c, 0.4)); ctx.fill()
    ball(ctx, x, y - r * 1.33, r * 0.2, '#ffffff')

def scarf(ctx, x, y, r, t, color='#7cc6fe'):
    """bufanda alrededor del "cuello" de un personaje redondo de radio r"""
    c = rgb(color); rrect(ctx, x - r * 0.75, y + r * 0.5, r * 1.5, r * 0.24, r * 0.12); ctx.set_source_rgba(*c); ctx.fill()
    ctx.save(); ctx.translate(x + r * 0.45, y + r * 0.6); ctx.rotate(0.15 + 0.05 * math.sin(t * 2)); rrect(ctx, -r * 0.11, 0, r * 0.22, r * 0.55, r * 0.1); ctx.set_source_rgba(*darker(c, 0.1)); ctx.fill(); ctx.restore()

def sunglasses(ctx, x, y, r, color='#3d3548'):
    """anteojos de sol para un personaje de radio r centrado en (x, y)"""
    ctx.set_source_rgba(*rgb(color, 0.92))
    for sx in (-1, 1):
        ctx.save(); ctx.translate(x + sx * 0.34 * r, y - 0.08 * r); ctx.scale(1, 0.8); ctx.arc(0, 0, 0.26 * r, 0, 2 * math.pi); ctx.restore(); ctx.fill()
    ctx.set_line_width(r * 0.05); ctx.move_to(x - 0.1 * r, y - 0.12 * r); ctx.line_to(x + 0.1 * r, y - 0.12 * r); ctx.stroke()
    ctx.set_source_rgba(1, 1, 1, 0.5)
    for sx in (-1, 1): ctx.arc(x + sx * 0.34 * r - 0.08 * r, y - 0.16 * r, 0.06 * r, 0, 2 * math.pi); ctx.fill()

def limb(ctx, x0, y0, x1, y1, w, color, end=None):
    """bracito o piernita redondeada; end = radio de la manito/piecito al final"""
    c = rgb(color) if isinstance(color, str) else color
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(w); ctx.set_source_rgba(*darker(c, 0.06)); ctx.move_to(x0, y0); ctx.line_to(x1, y1); ctx.stroke()
    if end: ball(ctx, x1, y1, end, c)
