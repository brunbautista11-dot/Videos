#!/usr/bin/env python3
"""python3 bebes/lib/run.py <video.py> audio | still t1,t2,... | render | strip
   salida en $BEBE_WORK (por defecto /home/claude/work/bebes)/<NAME>/"""
import sys, os, json, subprocess, importlib.util, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
WORK = os.environ.get('BEBE_WORK', '/home/claude/work/bebes'); os.environ['BEBE_WORK'] = WORK
FPS = 30

def load(path):
    spec = importlib.util.spec_from_file_location('video', path); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

def frames(mod, cue, f0, f1, out):
    import cairocffi as cairo, baby
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', f'{baby.W}x{baby.H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, baby.W, baby.H)
    for f in range(f0, f1):
        ctx = cairo.Context(s); mod.draw(ctx, f / FPS, cue); s.flush()
        p.stdin.write(bytes(s.get_data()))
    p.stdin.close(); p.wait()

def main():
    path, cmd = sys.argv[1], sys.argv[2]
    mod = load(path); d = os.path.join(WORK, mod.NAME); os.makedirs(d, exist_ok=True)
    cj = os.path.join(WORK, 'out', mod.NAME + '.json')
    if cmd == 'audio':
        import baby_audio as ba
        tl = ba.TL(mod.NAME); dur, beds = mod.build(tl); ba.mix_baby(tl, dur, beds, **getattr(mod, 'MIX', {})); return
    cue = json.load(open(cj))
    if cmd == 'still':
        import cairocffi as cairo, baby
        ts = [float(x) for x in sys.argv[3].split(',')]
        os.makedirs(os.path.join(d, 'stills'), exist_ok=True)
        for t in ts:
            s = cairo.ImageSurface(cairo.FORMAT_ARGB32, baby.W, baby.H); ctx = cairo.Context(s); mod.draw(ctx, t, cue)
            s.write_to_png(os.path.join(d, 'stills', f'{t:06.2f}.png'))
        # hoja de contacto chica para mirar de una
        ins = sorted(os.path.join(d, 'stills', f'{t:06.2f}.png') for t in ts)
        args = sum((['-i', x] for x in ins), [])
        n = len(ins); cols = min(n, 4); rows = math.ceil(n / cols)
        lay = '|'.join(f'{(i % cols) * 270}_{(i // cols) * 480}' for i in range(n))
        sc = ';'.join(f'[{i}:v]scale=270:480[s{i}]' for i in range(n))
        subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args + ['-filter_complex', sc + ';' + ''.join(f'[s{i}]' for i in range(n)) + f'xstack=inputs={n}:layout={lay}:fill=black' if n > 1 else f'[0:v]scale=270:480',
                        os.path.join(d, 'sheet.png')], check=True)
        print(os.path.join(d, 'sheet.png')); return
    if cmd == 'render':
        F = int(cue['dur'] * FPS); H = F // 2
        import multiprocessing as mp
        ps = [mp.Process(target=frames, args=(mod, cue, a, b, os.path.join(d, f'seg{i}.mp4'))) for i, (a, b) in enumerate(((0, H), (H, F)))]
        [p.start() for p in ps]; [p.join() for p in ps]
        open(os.path.join(d, 'cat.txt'), 'w').write(f"file '{d}/seg0.mp4'\nfile '{d}/seg1.mp4'\n")
        out = os.path.join(d, mod.NAME + '.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(d, 'cat.txt'), '-i', os.path.join(WORK, 'out', mod.NAME + '.wav'),
                        '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'fast', '-crf', '21', '-maxrate', '9M', '-bufsize', '18M', '-pix_fmt', 'yuv420p',
                        '-af', 'loudnorm=I=-15:TP=-2:LRA=9,aresample=48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out], check=True)
        print(out, os.path.getsize(out) // 1024 // 1024, 'MB'); return
    if cmd == 'strip':
        out = os.path.join(d, mod.NAME + '.mp4'); dur = cue['dur']
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out, '-vf', f'fps={8 / dur},scale=216:384,tile=8x1', '-frames:v', '1', os.path.join(d, 'strip.png')], check=True)
        print(os.path.join(d, 'strip.png'))

if __name__ == '__main__': main()
