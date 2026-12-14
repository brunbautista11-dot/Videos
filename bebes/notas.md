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

## 2026-12-13 — tanda B (bebe-6 a bebe-10)
Corregido de la tanda A:
- Duración: los 5 entre 38 y 46 s (ni cerca del mínimo ni largos de más).
- Lalo ahora tiene voz propia (`L`, es-MX-DaliaNeural aguda) y mueve la boca: canta los "¡splash!" (bebe-7), los "¡chap!" (bebe-9), pide "¡Otra vez!" (bebe-8), saluda y se despide. Además tiene acciones: salta en los charcos, baila con la música, se esconde atrás del arbusto.
- Pausas para que los papás respondan / el bebé busque: 1,2 s (cucú-tras y el huevo de dinos).
- Frases de canción cortas: "¡Splash, splash, splash!" llenaba el compás (2,55 de 2,73 s) y se acortó a "¡Splash, splash!" (1,7 s).
- Palabras grandes y personajes revisados en las fotos: se corrigieron el sol tapado por la palabra (bebe-10), el pollito tapado por la bañera y el patito encima de su cara (bebe-7), el paraguas que flotaba lejos (bebe-9) y los palillos del tambor que no tocaban el parche (bebe-8).
- Nada cruza el pasto al entrar: los escondites aparecen con fundido; el agua es la de la bañera/charco ovalado (nada de bordes rectos).
Para mejorar mañana:
- bebe-6 (cucú-tras): el patito se ve un poco abajo de la flor mientras está "escondido" (sirve de pista, pero podría estar del todo oculto o asomar a propósito). En el final, los 4 escondites quedan chicos.
- bebe-7 (baño): el pie derecho de Pompi queda tapado por el patito de goma; los brillitos de "limpito" son chicos.
- bebe-8 (instrumentos): entre un instrumento y el siguiente hay ~1 s de escenario vacío (fundido de salida + entrada): solapar los fundidos. La carita del xilofón es chica.
- bebe-9 (lluvia): queda mucho cielo vacío entre la nube y los personajes; se podrían agrandar.
- bebe-10 (dinos): los cuernitos son chicos para contarlos; los corazoncitos del saludo también.
- Nuevo en el motor (baby.py): dino(cuello/cuernitos/rex/placas/bebe), egg, instrument(tambor/xilofon/maracas/trompeta/campanita), note_glyph, bush, gift_box, big_flower, umbrella, raindrop, puddle, rainbow, rain_cloud, bathtub, foam, droplets. Audio: voz L, sfx_drum, sfx_xylo_run, sfx_maracas, sfx_trumpet, sfx_bell_ring, sfx_drip, rain_bed, sfx_splash, sfx_crack, sfx_steps.
- edge-tts directo desde la terminal falla por certificado; usar siempre el motor (audio_core ya configura el certificado del proxy).
- Volumen medido: -14,4 a -15,3 LUFS (parejo). Sigue sin poder escucharse.

## 2026-12-14 — tanda A (bebe-1 a bebe-5)
Corregido de ayer:
- Sin escenario vacío entre elementos: en el mar el animal nuevo entra nadando mientras el anterior sale; en la selva el siguiente empieza a subir antes de que baje el anterior; en "grande y chiquito" los pares se cruzan con fundido.
- Personajes más grandes y menos cielo vacío: la palabra grande bajó (y=520-830 según el video) y los personajes/animales se agrandaron (gallina r=255, animales del mar r=175-240, de la selva r=200-210).
- Pausas para que el bebé responda: 1,2-1,3 s ("¿Quién es?", "¿Quién es tan grande?", "¿Quién se esconde?", "¿Y vos? ¡Grande!").
- Lalo con voz y acciones en los 5: despierta a los pollitos, baila con el pulpo, se agranda y se achica, imita al mono ("¡U, u, a, a!") y saluda al loro, protagoniza la canción de la mañana.
- Lo escondido asoma a propósito (orejitas del mono, cuernitos de la jirafa) y el resto queda tapado por las hojas (recorte por debajo de y=1560).
- Duraciones: 39,5 a 42,2 s. Volumen: -14,9 a -15,6 LUFS (parejo).
Para mejorar mañana:
- bebe-1 (pollitos): la parte de la noche es linda pero la base de cuna entra con el cambio de luz; los pollitos se quedan bajo las alas después del amanecer (a propósito) y el lado derecho queda vacío hasta que llega Lalo.
- bebe-2 (mar): la roca del cangrejo está todo el video; podría aparecer recién con el cangrejo. La aleta dorsal del pez mirando a la izquierda queda un poco rara.
- bebe-3 (grande/chiquito): la palabra "chiquito" es muy chica a propósito (62 px); verificar que se lea en el celular, si no subir a ~75.
- bebe-4 (selva): mientras la jirafa estira el cuello se ve poco cuello (las hojas lo tapan); podría subir más alto.
- bebe-5 (buenos días): en el abrazo Pompi tapa medio cuerpo de Lalo; la taza de leche es chica.
- Nuevo en el motor (baby.py): seaweed, fish, octopus, turtle, crab, whale(spout=), leaf, lion, monkey(arms=), elephant(trunk=), giraffe(neck), parrot, bed(part='back'|'blanket'), cup, striped_ball, corn, snowflake(color=), bubble_helmet, heart. Audio: sfx_chirp, sfx_glug, sfx_whoosh, sfx_click, sfx_grow(up=), env_bed (envolvente para cambiar de base musical, ej. día→noche).
- Para tapar algo "detrás" de hojas/arbustos: `ctx.save(); ctx.rectangle(0, 0, W, Y); ctx.clip()` antes de dibujarlo.
- Sigue sin poder escucharse el audio: solo medido.

## 2026-12-14 — tanda B (bebe-6 a bebe-10)
Corregido de lo anterior:
- Cosas chicas agrandadas: corazones del final r=64-66 (antes ~40), mariposa 200, abejita 160, vaquita 150, caracol 165; hojas del viento 105; Lalo de la canción del cuerpo r=262.
- Menos cielo vacío: en el parque se subió el pasto (GY 1450→1330) y se agrandaron la hamaca y el tobogán; en el clima los personajes pasaron de r=170 a 200.
- Nada aparece antes de tiempo: la hoja de la vaquita aparece con ella y se va; el barrilete sale de la mano de Lalo; gorrito/bufanda y anteojos aparecen recién cuando se nombran.
- Personajes que no se tapan: los globos de Pompi se separaron del globo de Lalo; los corazones pasan por DETRÁS de los personajes; la nieve cae detrás de las caras (antes tapaba los ojitos).
- Sin escenario vacío: el bichito nuevo entra mientras el anterior sale; en el parque los juegos se cruzan con fundido.
- Palabras: ya no se superponen al cambiar (la vieja se achica antes de que salga la nueva; antes quedaba un resto "EJIT" encima de "¡ZUM, ZUM!").
- Lalo con voz y acciones en los 5 (sube al tobogán, infla el globo, hace las acciones del cuerpo, sostiene el barrilete).
- Duraciones 37,0 a 44,6 s. Volumen -14,9 a -15,7 LUFS (parejo).
Para mejorar mañana:
- bebe-6 (parque): en los fundidos entre juegos se ven por un instante Pompi y Lalo dobles (transparentes). Mejor que caminen de un juego al otro.
- bebe-7 (globito): "Rojo, azul, amarillo," ocupa 2,45 de 2,73 s del compás (justo). Pompi no tiene manito: el hilo sale del costado de su alita.
- bebe-8 (bichitos): Pompi y Lalo quedan chicos abajo en las esquinas y casi no actúan; la abejita al final mira hacia el borde.
- bebe-9 (cuerpo): los brazos de Lalo son "palitos" redondeados; en "¡sí, sí, sí!" el aro de luz tapa un poco la cara.
- bebe-10 (clima): el más corto (37 s). El sol al final vuelve chico al principio del fundido.
- Nuevo en el motor (baby.py): tree, swing_frame, swing_seat, slide, slide_pos, seesaw, sandbox, butterfly, bee (rediseñada: cara grande adelante, rayas atrás), ladybug (manchas en las dos mitades, cabeza clarita para que se vean los ojos), snail, kite, beanie, scarf, sunglasses, limb (bracito/piernita con manito). Audio: sfx_buzz, sfx_inflate, sfx_wind, sfx_slide_down, sfx_claps.
- Si un video usa `_fill_grad`, importarlo aparte (`from baby import _fill_grad`): el `import *` no trae nombres con guion bajo.
- Sigue sin poder escucharse el audio: solo medido.
