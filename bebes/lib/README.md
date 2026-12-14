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

## Agregado 2026-12-13 (tanda B)
- `dino(ctx, 'cuello'|'cuernitos'|'rex'|'placas'|'bebe', x, y, s, t, neck=, step=)`, `egg(..., crack=, open_=)`.
- `instrument(ctx, 'tambor'|'xilofon'|'maracas'|'trompeta'|'campanita', x, y, s, t, hit=)`, `note_glyph`.
- Escondites: `bush`, `gift_box(lid=)`, `big_flower`. Lluvia: `rain_cloud`, `raindrop`, `umbrella`, `puddle(ripple=)`, `rainbow(k=)`. Baño: `bathtub(front=)`, `foam`, `droplets`.
- Voz `L` = Lalo. Audio: `sfx_drum, sfx_xylo_run, sfx_maracas, sfx_trumpet, sfx_bell_ring, sfx_drip, rain_bed, sfx_splash, sfx_crack, sfx_steps`.

## Agregado 2026-12-14 (tanda A)
- Mar: `fish(..., d=±1)`, `octopus(dance=)`, `turtle(d=)`, `crab(claw=)`, `whale(spout=seg, d=)`, `seaweed`, `bubble_helmet`.
- Selva: `leaf`, `lion`, `monkey(arms=)`, `elephant(trunk=)`, `giraffe` (dibuja el cuello hasta abajo: recortar con clip), `parrot`.
- Casa/granja: `bed(part='back'|'blanket')`, `cup`, `striped_ball`, `corn`, `snowflake(color=)`, `heart(a=)`.
- Audio: `sfx_chirp, sfx_glug, sfx_whoosh, sfx_click, sfx_grow(up=)`, `env_bed(x, [(seg, gan), ...])` para cruzar bases (día/noche).

## Agregado 2026-12-14 (tanda B)
- Parque: `tree`, `swing_frame` + `swing_seat` (devuelve el asiento), `slide` + `slide_pos(k)`, `seesaw` (devuelve los extremos), `sandbox`.
- Jardín: `butterfly`, `bee(d=±1)`, `ladybug(open_=)`, `snail(d=±1)`. Clima: `kite(hand=)`, `beanie`, `scarf`, `sunglasses`. Cuerpo: `limb(x0, y0, x1, y1, ancho, color, end=radio_manito)`.
- Audio: `sfx_buzz, sfx_inflate, sfx_wind, sfx_slide_down, sfx_claps`.
