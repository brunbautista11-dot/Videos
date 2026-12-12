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
