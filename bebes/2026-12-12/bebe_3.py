"""bebe-3 — Canción original "Cinco estrellitas" (contar del 1 al 5)."""
import math
from baby import *

NAME = 'bebe-3'
BPM = 104; BEAT = 60 / BPM; BAR = 4 * BEAT
NUMS = [('UNO', 'Uno', 'Una estrellita.'), ('DOS', 'Dos', 'Dos estrellitas.'), ('TRES', 'Tres', 'Tres estrellitas.'),
        ('CUATRO', 'Cuatro', 'Cuatro estrellitas.'), ('CINCO', 'Cinco', 'Cinco estrellitas.')]
SCOL = ['#ffd23f', '#ff9f43', '#ff7eb6', '#7bdff2', '#b8a1ff']
MIX = dict(voice_db=-16, bed_db=-22, duck=0.25)

def build(tl):
    import baby_audio as ba
    b = lambda k: k * BAR
    tl.L('i1', 'MC', '¡Vamos a contar!', at=b(1) + 0.05, block=False)
    tl.L('i2', 'MC', '¡Con las estrellitas!', at=b(2) + 0.05, block=False)
    for i, (_, n, frase) in enumerate(NUMS):
        k = 3 + 2 * i
        tl.M(f'n{i}', gap=0); tl.marks[f'n{i}'] = round(b(k), 3)
        tl.L(f'n{i}', 'MC', f'¡{n}!', at=b(k) + 0.05, block=False)
        tl.S(ba.sfx_twinkle('F'), b(k) + 0.05, 0.8)
        tl.L(f'f{i}', 'MC', frase, at=b(k + 1) + 0.05, block=False)
    tl.marks['coro'] = round(b(13), 3)
    tl.L('c1', 'MC', 'Uno, dos, tres, cuatro y cinco,', at=b(13) + 0.05, block=False)
    tl.L('c2', 'MC', '¡las estrellitas saltan conmigo!', at=b(14.5) + 0.05, block=False)
    tl.marks['fin'] = round(b(16), 3)
    tl.L('o1', 'A', '¡Muy bien, bebé!', at=b(16) + 0.1, block=False)
    tl.L('o2', 'MC', '¡Chau, estrellitas!', at=b(17) + 0.05, block=False)
    dur = b(18) + 1.0
    mel = [(0, 1, 1), (0, 1, 1), (4, 1, 1), (4, 1, 1), (5, 1, 1), (4, 1, 1), (2, 1, 2),
           (3, 1, 1), (3, 1, 1), (2, 1, 1), (1, 1, 1), (0, 1, 4)]
    return dur, [(0, ba.song_bed(dur, 'F', BPM, prog=(0, 3, 4, 0), lead='bell', comp='uke', seed=31, melody=mel, gain_lead=0.55), 1.0)]

POS = [(540, 560), (250, 760), (830, 760), (360, 1020), (720, 1020)]

def draw(ctx, t, cue):
    mk = cue['marks']
    background(ctx, t, '#6c7fd8', '#c9b8ff', dots=['#ffffff', '#fff6a5'])
    # luna dormilona simpática
    ctx.set_source_rgba(1, 1, 0.85, 0.25); ctx.arc(900, 230, 120, 0, 2 * math.pi); ctx.fill()
    ball(ctx, 900, 230, 95, '#fff3b0'); face(ctx, 900, 235, 75, t, seed=4)
    for i in range(18):   # estrellitas de fondo, titilan muy despacio
        x = (i * 211) % W; y = 120 + (i * 137) % 520
        sparkle(ctx, x, y, 10 + 4 * (i % 3), a=0.5 + 0.3 * math.sin(t * 0.8 + i))
    ground(ctx, 1650, '#7ad19b', t, wave=14)
    beat = (t / BEAT) % 1; bounce = math.sin(math.pi * beat) ** 2
    shown = sum(1 for i in range(5) if t >= mk[f'n{i}'])
    coro = t >= mk['coro']
    for i in range(shown):
        x, y = POS[i]; k = pop((t - mk[f'n{i}']) / 0.6)
        jump = 45 * bounce if coro else 10 * math.sin(t * 2 + i)
        shape(ctx, 'estrella', x, y - jump, 130 * k, SCOL[i], t, seed=i, rot=0.08 * math.sin(t * 1.5 + i))
    # número grande
    if 0 < shown and not coro:
        i = shown - 1; tn = t - mk[f'n{i}']
        word(ctx, str(i + 1), W / 2, 1330, 300, SCOL[i] if i != 0 else '#f5a800', k=pop(tn / 0.5))
        word(ctx, NUMS[i][0], W / 2 - 40, 1540, 110, '#5b4fc4', k=pop((tn - 0.2) / 0.5))
    if shown == 0:
        word(ctx, '1 2 3 4 5', W / 2, 800, 150, '#ffffff', k=pop((t - BAR * 0.6) / 0.8), outline='#5b4fc4')
    if coro and t < mk['fin']:
        word(ctx, '¡A SALTAR!', W / 2, 1210, 140, '#ff7eb6', k=pop((t - mk['coro']) / 0.5))
    mA = talking(cue, t, 'A')
    critter(ctx, 'pompi', 965 if not coro else W / 2, 1590 if not coro else 1490, 90 if not coro else 150, t, mouth=mA,
            wave=1.0 if t > mk['fin'] else 0.0, squash=math.sin(t / BEAT * math.pi))
    if t >= mk['fin'] + BAR:
        word(ctx, '¡CHAU!', W / 2, 1210, 140, '#ff6b9a', k=pop((t - mk['fin'] - BAR) / 0.5))
