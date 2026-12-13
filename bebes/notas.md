# Notas para mejorar (leer antes de cada tanda)

## 2026-12-12 — tanda A (bebe-1 a bebe-5)
- Las "canciones" son voz con ritmo sobre la música (edge-tts no canta). Que las frases sean cortas para que entren holgadas en un compás.
- bebe-5: "Muevo la manito, ¡así, así!" ocupa casi todo el compás (2,5 s) y no deja respiro: usar frases más cortas o bajar el tempo a ~88.
- bebe-3: el coro "Uno, dos, tres, cuatro y cinco" dura 3,2 s y pisaba la línea siguiente; se corrigió dándole compás y medio. Siempre revisar en la salida de `audio` que ninguna línea empiece antes de que termine la anterior.
- En los fotogramas de prueba aparecieron textos tapados por Pompi (bebe-3 "CUATRO", bebe-5 Lalo encima de Pompi): se movieron antes del render. Revisar siempre que la palabra grande y los personajes no se pisen.
- El pico de Pompi casi no se nota cuando habla; se podría abrir más para que se vea que habla.
- El saludo con la alita en bebe-1 y bebe-2 era muy sutil; desde bebe-3 se hizo más amplio (sigue siendo lento).
- bebe-1: el globo sube cruzando el pasto al entrar; queda un poco raro un instante: que entre desde el costado o desde atrás de una nube.
- No se pudo escuchar el audio, solo medir el volumen (-15 LUFS, parejo). Si el dueño comenta algo del sonido, anotarlo acá.

## 2026-12-13 — tanda A (bebe-1 a bebe-5)
Corregido de ayer:
- Pico de Pompi: ahora se abre el doble y muestra la boquita rosada adentro (se nota que habla).
- Saludo con la alita más amplio (sigue lento).
- Frases de canciones más cortas y tempos más lentos (88, 72 y 92). `mix_baby` ahora avisa con "!! SE PISAN" si una línea empieza antes de que termine la anterior (en bebe-4 lo detectó y se arregló acortando la intro).
- Nueva regla automática: aviso si la primera voz empieza después de 1,5 s. Ayer bebe-5 tenía 5 s sin voz al principio; hoy los 5 videos hablan en el primer segundo.
- Objetos que entran: ahora entran desde el costado (vehículos) o crecen desde la varita (burbujas); nada cruza el pasto.
- Textos y personajes: revisados en las fotos de prueba; en bebe-3 la palabra del color tapaba la fruta y se bajó la fruta.
Para mejorar mañana:
- bebe-1 (vehículos, 48 s): es el más largo; se podría ajustar a ~40 s acortando los "hace..." o quitando un vehículo. En el final, el agua del barco es un rectángulo con borde recto a la izquierda: hacerla más natural (laguito redondeado).
- bebe-2 (burbujas): las burbujas comunes son finitas; la protagonista "chiquita" se ve poco. Lalo casi no participa: darle una acción (que reviente una burbuja).
- bebe-3 (frutas): la pera queda casi tapada por las uvas en la canasta; reordenar lugares. Pausa para que los papás respondan el color: 0,9 s, puede ser 1,2 s.
- bebe-4 (nana): las letras "z" se superponen un poco con SHHH al final; bajar la palabra o subir las z.
- bebe-5 (carita): dura 33 s (cerca del mínimo); se puede sumar una estrofa (pancita, piecitos). Lalo no mueve la boca porque canta la narradora: se podría hacer que Lalo "cante" con la boca.
- Nuevo en el motor (baby.py): vehicle(auto/colectivo/tren/avion/barco), fruit(manzana/banana/naranja/uva/pera/frutilla), moon, twinkle_star, bubble, glow_ring, water, rrect, critter(sleep=True). Audio: sfx_horn, sfx_bus, sfx_train, sfx_plane, sfx_ship, sfx_motor, sfx_bubbles, instrumento 'box' (cajita de música).
- Clonar con sparse-checkout sin .mp4 (el repo pesa mucho): `git clone --depth 1 --filter=blob:none --no-checkout ...` y luego `git sparse-checkout` excluyendo `*.mp4`; para agregar los MP4 usar `git add --sparse`.
- Sigue sin poder escucharse el audio: solo medido (-15,4 a -16,4 LUFS, parejo).
