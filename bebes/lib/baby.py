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
