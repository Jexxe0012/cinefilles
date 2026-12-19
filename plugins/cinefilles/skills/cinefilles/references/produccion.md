# Montaje, mezcla y verificación

## Preparar el espacio

Trabaja en una carpeta del proyecto separada de la instalación. Conserva originales, escena editable, audio y exportaciones con nombres distintos. Resuelve `scripts` a partir del directorio que contiene este `SKILL.md`, tanto si la instalación fue como skill personal como si se instaló el plugin. Los siguientes ejemplos usan PowerShell. Sustituye la ruta según la instalación.

```powershell
$cinefilles = '/ruta/real/a/skills/cinefilles'
$env:FFMPEG = node "$cinefilles/scripts/mezclar.cjs" --ffmpeg
& $env:FFMPEG -version
```

En macOS o Linux puedes usar una terminal POSIX.

```sh
cinefilles="/ruta/real/a/skills/cinefilles"
export FFMPEG="$(node "$cinefilles/scripts/mezclar.cjs" --ffmpeg)"
"$FFMPEG" -version
```

En los comandos de abajo usa `"$FFMPEG"` en lugar de `& $env:FFMPEG` para una terminal POSIX. El mezclador requiere Node.js y FFmpeg. Busca el ejecutable según la variable `FFMPEG`, la caché opcional de Windows en `~/.cache/cinefilles/ffmpeg.exe` o la de la versión anterior, y el PATH. Usa una ruta absoluta sin argumentos para fijar el ejecutable. Para probar la instalación, ejecuta `node "$cinefilles/scripts/comprobar.cjs"`. Las dos señales y el MP4 de prueba se crean en una carpeta temporal que luego se limpia. Evita modificar las dependencias de la aplicación para producir el video.

## Preparar imagen y tiempo

- Examina pistas, orientación efectiva, resolución, frecuencia real, duración, hora de comienzo y canales. Conserva las voces y el ambiente de la toma cuando formen parte de la historia. Para sincronizar grabaciones busca un evento compartido al principio y al final. Corrige deriva únicamente si se observa.
- Para escenas propias, elige Canvas para capas gráficas, Three.js para espacio y materiales o el motor del proyecto cuando proceda. Usa tiempo absoluto para que un ensayo parcial coincida con el render final. Anima el sujeto desde sus puntos de apoyo. Evita simular una acción articulada deformando una ilustración plana.
- Para una animación por código prepara cuadros numerados en una carpeta de trabajo o usa el motor local disponible. Si además está instalada `crear-trailer-proyecto`, puedes consultar su guía de escenas y usar su renderizador. Solo ejecuta escenas propias o revisadas.
- Para subtítulos, parte de la toma definitiva y comprueba nombres, signos, acentos y cambios de hablante. Corta por unidades de sentido, sincroniza inicio y salida con el habla, comprueba que no haya solapamientos accidentales y deja respirar el plano. Prueba a tamaño móvil y en silencio. Si se pide SRT, entrega tiempos crecientes en `HH:MM:SS,mmm` y texto UTF-8.

## Mezclar pistas locales o recuperadas de ElevenLabs

Guarda un plan JSON junto a las pistas. Este ejemplo supone una toma de voz de hasta 12 s, una base de al menos 15 s y un efecto corto. Sustituye los nombres y tiempos por los del material real.

```json
{
  "duracion": 15,
  "atenuar": true,
  "pistas": [
    {"rol": "voz", "archivo": "voz.wav", "inicio": 1},
    {"rol": "musica", "archivo": "base.mp3", "duracion": 15, "db": -14, "entrada": 0.4, "salida": 1.2},
    {"rol": "efecto", "archivo": "interruptor.wav", "inicio": 9.2, "db": -5}
  ]
}
```

```powershell
node "$cinefilles/scripts/mezclar.cjs" plan.json mezcla.wav
```

El [mezclador](../scripts/mezclar.cjs) lee la primera pista de audio de cada archivo. Las rutas se resuelven respecto al JSON. `inicio` coloca la toma en el montaje, `desde` elige dónde comenzar a leer el archivo y `duracion` de una pista indica cuánto usar desde ese punto. Todos los tiempos están en segundos. Sin duración de pista, se usa hasta el final del audio decodificado. Si no cabe, el script se detiene. Revisa la toma antes de decidir si ampliar el video o recortar silencios. `entrada` y `salida` son fundidos dentro de la toma. `db` ajusta la ganancia. Las posiciones, fundidos y ganancias omitidos valen cero.

El control `atenuar` está activo por defecto. La señal de `voz` reduce automáticamente `musica` y `ambiente` durante el habla. `efecto` queda independiente. Para una pista original que ya incluye diálogo y ambiente, evita añadir una copia de esa voz y verifica la atenuación. El limitador controla picos de muestra. Revisa el resultado por oído y mide la exportación final. El WAV PCM estéreo de 24 bits y 48 kHz se puede reutilizar en varias versiones.

## Exportar

Ejemplos alternativos. Elige el que corresponda y comprueba que el audio y la imagen tengan la duración prevista. El segundo sustituye el audio completo por la mezcla y conserva el video de un MP4 compatible. Incorpora al plan toda pista original que se deba oír.

```powershell
& $env:FFMPEG -n -framerate 30 -start_number 0 -i 'cuadros/%06d.png' -i mezcla.wav -map 0:v:0 -map 1:a:0 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart reel.mp4
& $env:FFMPEG -n -i montaje.mp4 -i mezcla.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart reel-con-voz.mp4
```

El primer comando usa cuadros de dimensiones pares desde `000000.png`. Ajusta la frecuencia a la escena. Para un render mudo omite el segundo archivo, el mapeo de audio y los parámetros de AAC. Mantén la cadencia del metraje real. Para una versión ligera reduce la dimensión adecuada sin estirar la imagen ni ampliarla. Elige la portada en un instante legible y ajústala al encuadre de publicación.

## Verificar cada archivo entregado

```powershell
& $env:FFMPEG -hide_banner -nostdin -nostats -xerror -progress pipe:1 -i reel.mp4 -map 0:v:0 -map '0:a:0?' -f null -
& $env:FFMPEG -hide_banner -nostdin -i reel.mp4 -map 0:a:0 -af 'ebur128=peak=true' -f null -
& $env:FFMPEG -n -ss 1.5 -i reel.mp4 -frames:v 1 muestra.png
```

Comprueba el código de salida, la duración, las dimensiones, la cadencia, las pistas y el total de cuadros decodificados. Si la pieza exige sonido, cambia `0:a:0?` por `0:a:0` para exigir la pista. La segunda orden solo aplica con audio. Ajusta el tiempo de la última para extraer muestras con nombres nuevos. Si está disponible el verificador de `crear-trailer-proyecto` también puedes usarlo para generar una plancha de revisión.

- Examina inicio, acción, cortes, último texto y cierre. Comprueba a escala de destino contraste, recortes, marcas o datos privados, fluidez y continuidad. Interpreta pausas, silencios y negros según la intención. Revisa tanto la portada como el recorte vertical si se entregan.
- Escucha cuando sea posible la voz contra el fondo y la transición más exigente. Revisa pronunciación, música, nivel integrado, picos, clics y coincidencia de efectos con la acción. La presencia de audio o un pico medido no garantiza inteligibilidad.
- Para una revisión puntual compara los tramos intactos. Si alargas una pausa, desplaza juntos video, mezcla, subtítulos y eventos posteriores. Informa del cambio de duración. Compara cuadros y audio decodificados cuando sea posible preservar los originales sin recodificar.
- Corrige y repite la verificación de la versión afectada. Informa por separado de decodificación, revisión de cuadros, escucha y reproducción completa únicamente en la medida realizada.
