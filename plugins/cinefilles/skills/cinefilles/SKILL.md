---
name: cinefilles
license: Licencia de uso de Cinefilles. Consulta LICENSE.
description: Crea, monta, adapta o corrige videos con producción local y ElevenLabs en modo híbrido. Úsala para Reels, historias y posts de Instagram, TikTok, Shorts, YouTube, piezas narradas, educativas, musicales, de marca o personales, y para sus guiones y storyboards. Si el encargo central es un tráiler o una demo de proyecto, prioriza crear-trailer-proyecto cuando esté disponible. Para analizar un clip sin editarlo o generar solo audio o una imagen, prefiere la herramienta específica.
---

# Cinefilles

Dirige la pieza a partir de lo que debe ver, oír y recordar el público. Toma las decisiones creativas que haya delegado el usuario. Si pide una idea, un guion o un presupuesto, entrega solo eso. Si pide video, produce un archivo reproducible y compruébalo.

## Elegir el trabajo

- **Pieza nueva.** Identifica destino, público, intención, duración, materiales y límites. Aprovecha referencias y datos ya disponibles. Pregunta únicamente si falta una decisión que cambie el resultado, el gasto o la privacidad. Cuando diga «sorprendeme», elige una dirección concreta y explica brevemente las suposiciones importantes.
- **Cambio puntual.** Localiza la versión correcta y delimita el instante o la pista. Conserva el original y lo demás tal como está. Evita volver a generar voz, música o imágenes para corregir un texto, un volumen o una pausa. Comprueba la continuidad antes y después del cambio.
- **Adaptación.** Conserva el sentido y la sincronía. Recompón encuadre, tipografía y subtítulos para cada destino. Si el pedido combina una demo real con un reel narrado, captura un recorrido verificado con datos de prueba, identifica las simulaciones y, si está disponible, consulta `crear-trailer-proyecto` y resuelve aquí narración, montaje y formatos con una sola línea de tiempo.

## Elegir recursos

Resuelve los recursos relativos a la carpeta de este `SKILL.md`. Para preparar el equipo o diagnosticar un fallo de instalación usa [la prueba local](scripts/comprobar.cjs). El guion y la planificación pueden hacerse sin dependencias adicionales. Para el montaje comprueba qué herramientas hay. Si falta una integración, continúa por la vía local cuando cumpla el encargo.

**Híbrido por defecto.** Reutiliza el material y la identidad del proyecto. Monta, mezcla, subtitula, exporta y verifica localmente. Elige ElevenLabs para la locución que falte, música original, ambiente, efectos, transcripción o doblaje cuando mejoren la pieza. Reserva la generación de video para planos que la necesiten. Un encargo que ya tenga todo el material puede terminar sin gastar créditos.

- **Local, sin conexión o sin subir archivos.** Trabaja con herramientas y recursos locales. «Sin créditos» excluye generaciones de pago. Respeta por separado las condiciones de privacidad.
- **Generativo.** Si lo piden, crea también los materiales visuales requeridos y conserva una edición local que permita cambiar un plano sin repetir el resto.
- Antes de usar el conector lee [ElevenLabs y control de gasto](references/elevenlabs.md). Distingue una consulta de capacidades, un borrador remoto y una generación. No presupongas permiso para subir material privado, contratar servicios, publicar o compartir. Si falta una autorización, avanza en las partes independientes.

## Trabajar con una sola línea de tiempo

1. Para una pieza nueva o un cambio de estilo, consulta [dirección e identidad](references/direccion.md). Lee `AUDIOVISUAL.md` y `DESIGN.md` del proyecto cuando existan. Decide qué guía el ritmo y marca acciones, palabras, pausas, cortes y efectos en segundos. Elige solo las herramientas pertinentes.
2. Ensaya el momento difícil o la composición más densa a baja resolución. En una pieza narrada mide la toma elegida y ajusta imagen y subtítulos a la voz real. En un montaje musical usa los acentos de la pista. Si ya hay metraje, preserva su sincronía y su cadencia.
3. Sigue [montaje, mezcla y verificación](references/produccion.md) para producir y revisar. Mantén fuentes, pistas y versiones en el área audiovisual del proyecto, separadas del producto y de la instalación de la skill. Para varias pistas usa [mezclar.cjs](scripts/mezclar.cjs). Si algo falla, corrige la etapa afectada y vuelve a verificar.
4. Entrega primero el video con un enlace, duración y formato. Añade portada, copia ligera, subtítulos, texto de publicación o fuentes según el encargo. Para una serie conserva las decisiones reutilizables de identidad. Indica qué se generó, qué se reutilizó, el gasto conocido y los límites de la revisión. Distingue una propuesta o un avance de una entrega terminada.
