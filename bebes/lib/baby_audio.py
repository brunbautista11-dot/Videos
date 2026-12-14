#!/usr/bin/env python3
"""Audio para videos de bebés: voces dulces (edge-tts, vía series/lib/audio_core.py), música infantil por código
(xilofón, campanitas, ukelele, bajo suave, shaker) y una mezcla pareja, sin golpes fuertes."""
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'series', 'lib'))
import audio_core as ac
from audio_core import *   # noqa

WORK = os.environ.get('BEBE_WORK', '/home/claude/work/bebes')
ac.CACHE = os.path.join(WORK, 'cache'); ac.OUT = os.path.join(WORK, 'out')
os.makedirs(ac.CACHE, exist_ok=True); os.makedirs(ac.OUT, exist_ok=True)

# voces del canal (nombre -> voz, velocidad, tono, efecto, ganancia, clase)
VO.update({
    'M':  ('es-UY-ValentinaNeural', '-6%', '+14Hz', 'dry', 1.0, 'n'),    # narradora: "mamá/maestra que juega"
    'MC': ('es-UY-ValentinaNeural', '-2%', '+22Hz', 'dry', 1.0, 'n'),    # cantando, más agudo y alegre
    'MS': ('es-UY-ValentinaNeural', '-14%', '+8Hz', 'dry', 1.0, 'n'),    # suave/lento
    'A':  ('es-AR-ElenaNeural', '-4%', '+30Hz', 'dry', 1.0, 'n'),        # personaje (Pompi), vocecita
})

NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def hz(n, octave=4):
    """'C', 4 -> frecuencia; también acepta midi int"""
    m = n if isinstance(n, int) else 12 * (octave + 1) + NOTE[n]
    return 440.0 * 2 ** ((m - 69) / 12)
def midi(n, octave=4): return 12 * (octave + 1) + NOTE[n]

# ------------------------------------------------------------------ instrumentos (suaves)
def _t(d): return np.arange(int(d * SR)) / SR
def xylo(f, d=0.6, g=1.0):
    t = _t(d); y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.28) + 0.3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / 0.06)
    y += 0.1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / 0.015)
    return fade(y, 0.002, 0.05) * g
def bell(f, d=1.4, g=1.0):
    t = _t(d); y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.3) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.12)
    return fade(y * np.exp(-t / 0.6), 0.002, 0.1) * g
def uke(f, d=0.9, g=1.0):
    t = _t(d); y = np.zeros_like(t)
    for k in range(1, 8):
        y += np.sin(2 * np.pi * f * k * t + k) / k ** 1.4 * np.exp(-t / (0.45 / k ** 0.7))
    return fade(y * np.minimum(1, t / 0.004), 0.0, 0.08) * g * 0.8
def bass(f, d=0.5, g=1.0):
    t = _t(d); y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    return fade(y * np.exp(-t / 0.35), 0.006, 0.08) * g
def shaker(g=1.0): return nb(0.07, 5000, 11000, 0.018, 0.18 * g)
def soft_kick(g=1.0):
    t = _t(0.3); return np.sin(2 * np.pi * (60 + 40 * np.exp(-t * 30)) * t) * np.exp(-t / 0.08) * 0.35 * g
def clap(g=1.0): return nb(0.12, 900, 4000, 0.03, 0.25 * g)
INSTR = {'xylo': xylo, 'bell': bell, 'uke': uke}

# progresiones en grados (raíz, acorde) de una escala mayor
SCALE = [0, 2, 4, 5, 7, 9, 11]
def chord(key, deg):
    r = midi(key, 3)
    return [r + SCALE[(deg + i) % 7] + 12 * ((deg + i) // 7) for i in (0, 2, 4)]

def song_bed(dur, key='C', bpm=100, prog=(0, 4, 5, 3), lead='xylo', comp='uke', melody=None, seed=1, drums=True, gain_lead=0.6):
    """Base musical alegre. melody: lista de (grado, octava_offset, duración_en_beats) que se repite (motivo repetitivo)."""
    rng_ = np.random.default_rng(seed); n = int((dur + 2) * SR); o = np.zeros((n, 2)); beat = 60 / bpm
    def put(y, at, pan=0.5, g=1.0):
        s = int(at * SR)
        if s >= n: return
        y = y[:n - s]; o[s:s + len(y), 0] += y * (1 - pan) * g * 2; o[s:s + len(y), 1] += y * pan * g * 2
    if melody is None:
        melody = [(0, 1, 1), (2, 1, 1), (4, 1, 1), (2, 1, 1), (3, 1, 1), (2, 1, 0.5), (1, 1, 0.5), (0, 1, 2)]
    mel_beats = sum(m[2] for m in melody)
    bar = 0; t0 = 0.0
    while t0 < dur:
        deg = prog[bar % len(prog)]; ch = chord(key, deg)
        # acompañamiento: rasgueo suave en 1 y 3, y "cha" en 2 y 4
        for b in range(4):
            at = t0 + b * beat
            if comp == 'uke':
                for i, m in enumerate(ch): put(INSTR['uke'](hz(m + 12), 0.9, 0.16 if b % 2 == 0 else 0.1), at + i * 0.012, 0.35 + 0.15 * i)
            elif comp == 'arp':
                for i in range(2):
                    m = ch[(b * 2 + i) % 3] + 12
                    put(bell(hz(m), 1.0, 0.07), at + i * beat / 2, 0.3 + 0.4 * ((b + i) % 2))
            if b in (0, 2): put(bass(hz(ch[0] - 12), beat * 1.6, 0.5), at, 0.5)
            if drums:
                put(shaker(1.0), at + beat / 2, 0.7)
                if b in (0, 2): put(soft_kick(0.8), at, 0.5)
        t0 += 4 * beat; bar += 1
    # melodía repetitiva
    t0 = 0.0; i = 0; ln = INSTR[lead]
    while t0 < dur:
        dg, oc, bl = melody[i % len(melody)]
        if dg is not None:
            m = midi(key, 5) + SCALE[dg % 7] + 12 * (dg // 7) + 12 * (oc - 1)
            put(ln(hz(m), max(0.5, bl * beat * 1.3), gain_lead * 0.22), t0, 0.5 + 0.15 * np.sin(i))
        t0 += bl * beat; i += 1
    o = lp(o, 9000)
    return reverb(o, 1.2, 0.18, dark=7000, seed=seed)[:int(dur * SR)]

def lullaby_bed(dur, key='F', bpm=70, seed=2):
    return song_bed(dur, key, bpm, prog=(0, 3, 4, 0), lead='bell', comp='arp', drums=False, seed=seed, gain_lead=0.5,
                    melody=[(4, 1, 2), (2, 1, 1), (3, 1, 1), (4, 1, 2), (0, 1, 2), (1, 1, 1), (2, 1, 1), (0, 1, 4)])

# ------------------------------------------------------------------ efectos tiernos
def sfx_pop(f=600, g=1.0):
    t = _t(0.18); y = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * t / 0.18)) / SR) * np.exp(-t / 0.05)
    return reverb(y * 0.35 * g, 0.5, 0.15, seed=90)
def sfx_twinkle(key='C', g=1.0):
    o = np.zeros(int(1.6 * SR))
    for i, d in enumerate((0, 4, 7, 12)):
        y = bell(hz(midi(key, 6) + d), 1.2, 0.18 * g); s = int(i * 0.09 * SR); o[s:s + len(y)] += y[:len(o) - s]
    return reverb(o, 1.0, 0.3, seed=91)
def sfx_slide_up(g=1.0):
    t = _t(0.5); y = np.sin(2 * np.pi * np.cumsum(400 + 900 * (t / 0.5) ** 1.5) / SR) * np.sin(np.pi * t / 0.5) * 0.25
    return reverb(y * g, 0.6, 0.2, seed=92)
def sfx_boing(g=1.0):
    t = _t(0.5); f = 220 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.2)
    return reverb(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18) * 0.3 * g, 0.5, 0.15, seed=93)

# ------------------------------------------------------------------ mezcla
def mix_baby(tl, dur, beds, voice_db=-16, bed_db=-24, sfx_db=-20, duck=0.35):
    n = int(dur * SR); bed = np.zeros((n, 2)); vo = np.zeros((n, 2)); fxb = np.zeros((n, 2))
    def put(buf, x, at, g=1.0):
        s = int(at * SR)
        if s >= n or s + len(x) <= 0: return
        if s < 0: x = x[-s:]; s = 0
        x = x[:n - s]; buf[s:s + len(x)] += x * g
    for at, x, g in beds: put(bed, st(x), at, g)
    for at, x in tl.voice: put(vo, x, at)
    for at, x in tl.sfx: put(fxb, x, at)
    def lvl(x, pct):
        w = int(0.3 * SR); e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(w) / w, 'same')[::w // 2]); e = e[e > 1e-4]
        return np.percentile(e, pct) if len(e) else 1e-9
    if np.abs(vo).max() > 0: vo *= 10 ** (voice_db / 20) / lvl(vo, 70)
    if np.abs(bed).max() > 0: bed *= 10 ** (bed_db / 20) / lvl(bed, 80)
    if np.abs(fxb).max() > 0: fxb *= min(1.0, 10 ** (sfx_db / 20) / lvl(fxb, 95))
    e = lp(np.abs(vo).max(1), 4); dk = 1 - duck * np.clip(e / 0.06, 0, 1)
    m = bed * dk[:, None] + vo + fxb
    m = fade(m, 0.3, 1.2)
    m = np.tanh(m * 1.2) / np.tanh(1.2) * 0.9          # limitador suave: nada de golpes
    # control (notas 12/12): ninguna línea debe empezar antes de que termine la anterior
    ls = sorted(tl.lines, key=lambda l: l['start'])
    for a, b in zip(ls, ls[1:]):
        if b['start'] < a['end'] - 0.02: print(f"  !! SE PISAN: '{a['text']}' termina {a['end']:.2f} y '{b['text']}' empieza {b['start']:.2f}")
    if ls and ls[0]['start'] > 1.5: print(f"  !! la primera voz empieza tarde ({ls[0]['start']:.2f} s): que se hable en el primer segundo")
    wav = os.path.join(ac.OUT, tl.name + '.wav')
    wavfile.write(wav, SR, (np.clip(m, -1, 1) * 32767).astype(np.int16))
    json.dump(dict(dur=dur, lines=tl.lines, marks=tl.marks), open(os.path.join(ac.OUT, tl.name + '.json'), 'w'), ensure_ascii=False, indent=1)
    print(tl.name, 'dur', round(dur, 2))
    for l in tl.lines: print(f"  {l['start']:6.2f}-{l['end']:6.2f} {l['spk']:3s} {l['text']}")
    print('  marks', tl.marks)
    return wav


# ------------------------------------------------------------------ efectos nuevos (2026-12-13), todos suaves
def _env(d, a=0.02, r=0.08):
    t = _t(d); return np.minimum(1, t / a) * np.minimum(1, (d - t) / r).clip(0, 1)
def sfx_horn(n=2, f=520, g=1.0):
    """bocina de juguete "bip bip" (dos notas cuadraditas suavizadas)"""
    o = np.zeros(int((0.32 * n + 0.4) * SR))
    for i in range(n):
        d = 0.2; t = _t(d); y = np.tanh(2.5 * np.sin(2 * np.pi * f * t)) + 0.6 * np.tanh(2.5 * np.sin(2 * np.pi * f * 1.26 * t))
        y = lp(y * _env(d, 0.01, 0.05), 2500) * 0.22 * g; s = int(i * 0.3 * SR); o[s:s + len(y)] += y
    return reverb(o, 0.5, 0.15, seed=94)
def sfx_bus(g=1.0):
    d = 0.9; t = _t(d); y = sum(np.tanh(2 * np.sin(2 * np.pi * f * t)) for f in (233, 294)) * _env(d, 0.03, 0.2)
    return reverb(lp(y, 1800) * 0.16 * g, 0.6, 0.15, seed=95)
def sfx_train(d=2.0, g=1.0):
    """chucu-chucu suave + silbato dulce"""
    o = np.zeros(int((d + 1.2) * SR)); k = 0
    while k * 0.25 < d:
        y = nb(0.16, 300, 2200, 0.05, 0.5 if k % 2 == 0 else 0.3); s = int(k * 0.25 * SR); o[s:s + len(y)] += y; k += 1
    tt = _t(0.9); w = (np.sin(2 * np.pi * 880 * tt) + 0.5 * np.sin(2 * np.pi * 1108 * tt)) * _env(0.9, 0.08, 0.3) * 0.18
    s = int(d * SR); o[s:s + len(w)] += w
    return reverb(o * g, 0.8, 0.2, seed=96)
def sfx_plane(d=2.2, g=1.0):
    n = noise(d); y = bp(n, 300, 1400) * np.sin(np.pi * _t(d) / d) ** 2
    t = _t(d); y += 0.15 * np.sin(2 * np.pi * np.cumsum(180 + 60 * t / d) / SR) * np.sin(np.pi * t / d)
    return reverb(y * 0.25 * g, 1.0, 0.25, seed=97)
def sfx_ship(g=1.0):
    d = 1.4; t = _t(d); y = (np.sin(2 * np.pi * 147 * t) + 0.5 * np.sin(2 * np.pi * 294 * t) + 0.25 * np.sin(2 * np.pi * 220 * t)) * _env(d, 0.15, 0.4)
    return reverb(y * 0.22 * g, 1.2, 0.25, seed=98)
def sfx_motor(d=1.4, g=1.0):
    """brum-brum de juguete"""
    t = _t(d); f = 70 + 25 * np.sin(2 * np.pi * 1.4 * t) ** 2
    y = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) * _env(d, 0.1, 0.3)
    return reverb(lp(y, 900) * 0.25 * g, 0.5, 0.12, seed=99)
def sfx_bubbles(n=5, g=1.0, seed=3):
    r = np.random.default_rng(seed); o = np.zeros(int((n * 0.22 + 0.6) * SR))
    for i in range(n):
        y = sfx_pop(500 + r.integers(0, 500), 0.7 * g)[:, 0]; s = int((i * 0.22 + r.uniform(0, 0.08)) * SR); o[s:s + len(y)] += y[:len(o) - s]
    return o
def musicbox(f, d=1.6, g=1.0):
    t = _t(d); y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.2) + 0.12 * np.sin(2 * np.pi * f * 4.2 * t) * np.exp(-t / 0.05)
    return fade(y * np.exp(-t / 0.7), 0.002, 0.2) * g
INSTR['box'] = musicbox


# ------------------------------------------------------------------ voz de Lalo y sonidos nuevos (2026-12-13, tanda B)
VO['L'] = ('es-MX-DaliaNeural', '-4%', '+26Hz', 'dry', 1.0, 'n')     # Lalo, osito: vocecita dulce (distinta de Pompi)
def sfx_drum(n=3, gap=0.42, g=1.0):
    """tambor suave: bum, bum, bum"""
    o = np.zeros(int((n * gap + 0.8) * SR))
    for i in range(n):
        t = _t(0.6); y = np.sin(2 * np.pi * np.cumsum(95 + 60 * np.exp(-t * 18)) / SR) * np.exp(-t / 0.22) + nb(0.6, 200, 1500, 0.03, 0.25)[:len(t)]
        s = int(i * gap * SR); o[s:s + len(y)] += y * 0.4
    return reverb(o * g, 0.7, 0.18, seed=101)
def sfx_xylo_run(key='C', g=1.0, up=True):
    o = np.zeros(int(2.0 * SR)); notes = [0, 2, 4, 5, 7, 9, 11, 12]
    for i, d in enumerate(notes if up else notes[::-1]):
        y = xylo(hz(midi(key, 5) + d), 0.7, 0.35); s = int(i * 0.13 * SR); o[s:s + len(y)] += y[:len(o) - s]
    return reverb(o * g, 0.8, 0.2, seed=102)
def sfx_maracas(n=6, g=1.0):
    o = np.zeros(int((n * 0.2 + 0.5) * SR))
    for i in range(n):
        y = nb(0.12, 4000, 11000, 0.03 if i % 2 == 0 else 0.05, 0.5 if i % 2 == 0 else 0.35); s = int(i * 0.2 * SR); o[s:s + len(y)] += y[:len(o) - s]
    return reverb(o * g, 0.5, 0.12, seed=103)
def brass(f, d=0.5, g=1.0):
    t = _t(d); y = sum(np.sin(2 * np.pi * f * k * t + 0.3 * np.sin(2 * np.pi * 5 * t)) / k ** 1.1 for k in range(1, 9))
    env = np.minimum(1, t / 0.06) * np.minimum(1, (d - t) / 0.12).clip(0, 1)
    return lp(y * env, 2600) * 0.18 * g
def sfx_trumpet(key='C', g=1.0):
    """tu-tu-tuuu suave"""
    o = np.zeros(int(2.0 * SR))
    for at, d, deg in ((0, 0.28, 0), (0.33, 0.28, 4), (0.66, 0.8, 7)):
        y = brass(hz(midi(key, 4) + deg), d); s = int(at * SR); o[s:s + len(y)] += y
    return reverb(o * g, 0.9, 0.2, seed=104)
def sfx_bell_ring(key='C', g=1.0, n=4):
    o = np.zeros(int((n * 0.3 + 1.6) * SR))
    for i in range(n):
        y = bell(hz(midi(key, 6) + (0 if i % 2 == 0 else 4)), 1.4, 0.3); s = int(i * 0.3 * SR); o[s:s + len(y)] += y[:len(o) - s]
    return reverb(o * g, 1.0, 0.25, seed=105)
def sfx_drip(f=1400, g=1.0):
    """plic: gotita"""
    t = _t(0.15); y = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.8 * t / 0.15)) / SR) * np.exp(-t / 0.035)
    return reverb(y * 0.3 * g, 0.4, 0.15, seed=106)
def rain_bed(dur, g=1.0, seed=7):
    """lluvia suave de fondo (sin truenos)"""
    r = np.random.default_rng(seed); y = bp(r.standard_normal((int(dur * SR), 2)), 1200, 6000) * 0.05
    return y * g
def sfx_splash(g=1.0):
    t = _t(0.5); y = bp(noise(0.5), 600, 3500) * np.exp(-t / 0.12) * np.minimum(1, t / 0.01)
    return reverb(y * 0.5 * g, 0.5, 0.15, seed=107)
def sfx_crack(n=3, g=1.0):
    o = np.zeros(int((n * 0.25 + 0.4) * SR))
    for i in range(n):
        y = nb(0.05, 1500, 5000, 0.012, 0.4); s = int(i * 0.25 * SR); o[s:s + len(y)] += y[:len(o) - s]
    return reverb(o * g, 0.4, 0.12, seed=108)
def sfx_steps(n=3, gap=0.45, g=1.0):
    o = np.zeros(int((n * gap + 0.5) * SR))
    for i in range(n):
        y = soft_kick(1.0) * 1.4; s = int(i * gap * SR); o[s:s + len(y)] += y
    return reverb(o * g, 0.5, 0.12, seed=109)


# ------------------------------------------------------------------ sonidos nuevos (2026-12-14)
def sfx_chirp(n=1, f=2600, g=1.0):
    """pío de pollito, suave"""
    o = np.zeros(int((n * 0.16 + 0.3) * SR))
    for i in range(n):
        d = 0.11; t = _t(d); fr = f * (1 + 0.25 * np.sin(np.pi * t / d))
        y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / d) ** 2 * 0.18 * g; s = int(i * 0.16 * SR); o[s:s + len(y)] += y
    return reverb(o, 0.4, 0.12, seed=110)
def sfx_glug(n=2, g=1.0):
    """glu-glu de pececito (burbujitas graves)"""
    o = np.zeros(int((n * 0.3 + 0.5) * SR))
    for i in range(n):
        t = _t(0.16); y = np.sin(2 * np.pi * np.cumsum(260 + 500 * t / 0.16) / SR) * np.sin(np.pi * t / 0.16) * 0.3 * g
        s = int(i * 0.3 * SR); o[s:s + len(y)] += y
    return reverb(o, 0.6, 0.2, seed=111)
def sfx_whoosh(d=1.2, g=1.0):
    """chorro de agua de la ballena (suave)"""
    t = _t(d); y = bp(noise(d), 800, 5000) * np.sin(np.pi * t / d) ** 1.5
    return reverb(y * 0.35 * g, 0.8, 0.2, seed=112)
def sfx_click(n=2, g=1.0):
    """clic-clac del cangrejo"""
    o = np.zeros(int((n * 0.3 + 0.3) * SR))
    for i in range(n):
        y = nb(0.04, 2000, 7000, 0.008, 0.6); s = int(i * 0.3 * SR); o[s:s + len(y)] += y[:len(o) - s]
    return reverb(o * g, 0.3, 0.1, seed=113)
def sfx_grow(up=True, g=1.0):
    """se agranda (sube) o se achica (baja), dulce"""
    t = _t(0.7); f = (300 + 600 * (t / 0.7)) if up else (900 - 600 * (t / 0.7))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.7) * 0.22
    return reverb(y * g, 0.6, 0.2, seed=114)
def env_bed(x, pts):
    """multiplica una base por una envolvente de puntos (seg, ganancia) con transiciones lineales"""
    n = len(x); tt = np.arange(n) / SR; ts, gs = zip(*pts); e = np.interp(tt, ts, gs)
    return x * (e[:, None] if x.ndim == 2 else e)


# ------------------------------------------------------------------ sonidos nuevos (2026-12-14, tanda B)
def sfx_buzz(d=1.2, g=1.0):
    """bzzz de abejita, suave y corto (sin agudos molestos)"""
    t = _t(d); f = 190 + 12 * np.sin(2 * np.pi * 3 * t)
    y = np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * t / d) ** 1.2
    return reverb(lp(y, 1200) * 0.18 * g, 0.4, 0.12, seed=120)
def sfx_inflate(d=0.9, g=1.0):
    """fff: inflar el globo (aire suave que sube de tono)"""
    t = _t(d); y = bp(noise(d), 700, 3000) * np.sin(np.pi * t / d) ** 1.5 * 0.35
    y += 0.08 * np.sin(2 * np.pi * np.cumsum(250 + 300 * t / d) / SR) * np.sin(np.pi * t / d)
    return reverb(y * g, 0.5, 0.15, seed=121)
def sfx_wind(d=2.5, g=1.0):
    """viento suave (fiuuu)"""
    t = _t(d); n = noise(d); y = bp(n, 300, 1600) * np.sin(np.pi * t / d) ** 2 * 0.3
    y += 0.06 * np.sin(2 * np.pi * np.cumsum(500 + 250 * np.sin(np.pi * t / d)) / SR) * np.sin(np.pi * t / d) ** 2
    return reverb(y * g, 1.0, 0.2, seed=122)
def sfx_slide_down(g=1.0):
    t = _t(0.9); y = np.sin(2 * np.pi * np.cumsum(1100 - 600 * (t / 0.9)) / SR) * np.sin(np.pi * t / 0.9) * 0.2
    return reverb(y * g, 0.6, 0.2, seed=123)
def sfx_claps(n=2, gap=0.42, g=1.0):
    o = np.zeros(int((n * gap + 0.5) * SR))
    for i in range(n):
        y = clap(1.0) * 1.6; s = int(i * gap * SR); o[s:s + len(y)] += y
    return reverb(o * g, 0.4, 0.12, seed=124)
