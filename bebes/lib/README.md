# Motor 2D para videos de bebés

Dibujos redondos y suaves con cairo + voces edge-tts + música por código + ffmpeg. Un video de 40 s se renderiza en ~1 minuto
(mucho más rápido que el motor 3D de las series), así que conviene usar este motor para los videos de bebés.

## Preparar (sesión nueva)
```
pip install --break-system-packages cairocffi edge-tts scipy numpy
```
Usa `series/lib/audio_core.py` (voces y mezcla) y la fuente Poppins.

## Hacer un video
Cada video es un `.py` en `bebes/AAAA-MM-DD/` (ver `bebes/2026-12-12/bebe_1.py` a `bebe_5.py` como ejemplos) con:
`NAME`, `build(tl)` (arma voces, efectos y música; devuelve `(dur, beds)`) y `draw(ctx, t, cue)` (dibuja el fotograma del segundo t).
```
python3 bebes/lib/run.py bebes/AAAA-MM-DD/bebe_N.py audio
python3 bebes/lib/run.py bebes/AAAA-MM-DD/bebe_N.py still 1,5,10,...   # MIRAR /home/claude/work/bebes/bebe-N/sheet.png
python3 bebes/lib/run.py bebes/AAAA-MM-DD/bebe_N.py render             # -> /home/claude/work/bebes/bebe-N/bebe-N.mp4
python3 bebes/lib/run.py bebes/AAAA-MM-DD/bebe_N.py strip              # tira de 8 fotogramas del MP4 final
```
## Piezas (`baby.py`)
- Personajes del canal: `critter(ctx, 'pompi'|'lalo', ...)` y animalitos `vaca, pato, oveja, cerdito, perrito, gato, pollito, gallina`.
  `mouth=talking(cue, t, 'A')` mueve la boca con la voz; `wave=1` saluda con la alita.
- Formas con carita: `shape(ctx, 'circulo'|'cuadrado'|'triangulo'|'estrella'|'corazon', ...)`; `balloon`, `sun`, `cloud`, `sparkle`.
- Fondo: `background` (degradé + burbujitas lentas), `ground` (pasto ondulado). Texto grande: `word` (1-3 palabras).
## Audio (`baby_audio.py`)
Voces: `M` narradora (es-UY-ValentinaNeural), `MC` cantando, `MS` suave, `A` Pompi (es-AR-ElenaNeural aguda).
Música: `song_bed(dur, key, bpm, prog, lead='xylo'|'bell'|'uke', comp='uke'|'arp', melody=...)`, `lullaby_bed`.
Efectos tiernos: `sfx_pop, sfx_twinkle, sfx_slide_up, sfx_boing`. Mezcla pareja con `mix_baby` y loudnorm -15 LUFS al final.
Para canciones: poner cada línea en un compás con `tl.L(..., at=k*BAR, block=False)` y verificar que no se pisen.

## Agregado 2026-12-13
- `vehicle(ctx, 'auto'|'colectivo'|'tren'|'avion'|'barco', x, y, escala, t)`, `water(ctx, y, t)`, `rrect(...)`.
- `fruit(ctx, 'manzana'|'banana'|'naranja'|'uva'|'pera'|'frutilla', x, y, r, t)`.
- `moon`, `twinkle_star`, `bubble`, `glow_ring` (aro para señalar), `critter(..., sleep=True)` (ojos cerrados).
- Audio: `sfx_horn, sfx_bus, sfx_train, sfx_plane, sfx_ship, sfx_motor, sfx_bubbles`, `lead='box'` (cajita de música).
- `mix_baby` avisa si dos voces se pisan o si la primera voz empieza tarde.
- El clon sin MP4 (sparse) necesita `git add --sparse` para agregar videos.
