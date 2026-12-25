# Cuentos que suenan

App para leer cuentos infantiles en voz alta. Escucha por el micrófono, marca lo
que se va leyendo y reproduce el sonido de cada palabra cuando se dice.

- **Cuentos:** cuatro cuentos originales; la página avanza sola al terminarla.
- **Inventar:** se habla libremente y lo que se nombra aparece y suena.
- **Escribir:** cuentos propios, guardados solo en ese navegador.

## Usarla

No necesita instalación ni compilación. Desde esta carpeta:

    python3 -m http.server 8080

y abrir <http://localhost:8080>. Para publicarla, sirve cualquier hosting de
archivos estáticos con **HTTPS** (los navegadores lo exigen para el micrófono).
En Vercel: proyecto nuevo con *Framework* = Other, sin comando de compilación.

El reconocimiento de voz lo pone el navegador: Chrome, Edge o Safari. En Firefox
no existe y la app funciona tocando las palabras. Chrome necesita internet para esto.

## Instalarla

Es una aplicación web instalable (PWA). Una vez publicada con HTTPS:

- **Android y computador (Chrome o Edge):** botón «Instalar» de la app o del navegador.
- **iPhone y iPad (Safari):** Compartir → Agregar a inicio.

Después abre en su propia ventana y también sin internet. Sin conexión funcionan los
cuentos y tocar los sonidos; el reconocimiento de voz suele necesitar internet.
Al agregar un sonido, súmalo también a `AUDIOS` en `sw.js`.

## Cambiar cosas

- `js/cuentos.js`: los textos. Los sonidos salen solos de las palabras.
- `js/sonidos.js`: los 30 sonidos y las palabras que los activan.
- `audio/`: las grabaciones. Para poner una nueva, guarda `audio/<id>.mp3` sin silencio
  al inicio y agrega el id a `GRABADOS` en `js/sonidos.js`. Faltan gallo, pato, lobo,
  abeja, buho, raton y sueno (ronquido), que por ahora se fabrican con código.
- `js/dibujos.js`: un dibujo por sonido.
- `js/seguidor.js`: cómo se sigue la voz. Pruebas: `npm install` y `npm test`.

## Origen de los sonidos

Las grabaciones vienen del paquete npm `game-sound-effects` 0.2, licencia CC0 1.0
(uso libre, sin crédito obligatorio): autores de OpenGameArt y Kenney. Aquí están
recortadas, unidas y con el volumen emparejado.
