# Estudio audiovisual · 1.0.0

Skill para Codex que convierte una idea o material existente en un video. Incluye dirección creativa, montaje, mezcla de audio y revisión para distintos formatos. El modo híbrido combina el trabajo local con ElevenLabs cuando la persona que usa la skill decide generar recursos.

## Instalar desde GitHub

En Codex, copia este pedido para instalar la skill desde la versión 1.0.0.

```text
$skill-installer Instala la skill desde https://github.com/Jexxe0012/estudio-audiovisual/tree/v1.0.0/plugins/estudio-audiovisual/skills/estudio-audiovisual
```

En el siguiente turno escribe `$estudio-audiovisual`. Si necesitas la prueba de audio y video sin descargar el ZIP, pídele a Codex que ejecute `scripts/comprobar.cjs` desde la carpeta de la skill instalada.

## Instalar desde el ZIP

[Descargar Estudio audiovisual 1.0.0](https://github.com/Jexxe0012/estudio-audiovisual/releases/download/v1.0.0/Estudio-Audiovisual-1.0.0.zip) · [Ver la versión](https://github.com/Jexxe0012/estudio-audiovisual/releases/tag/v1.0.0)

Extrae el ZIP completo. Abre una terminal en la carpeta donde están `instalar.cjs` y este archivo. Con [Node.js](https://nodejs.org/) de una versión LTS reciente, ejecuta en Windows, macOS o Linux

```sh
node instalar.cjs
```

En el siguiente turno de Codex escribe `$estudio-audiovisual`. Si la skill todavía no aparece, reinicia Codex. Prueba con este pedido sin generar contenido de pago.

> $estudio-audiovisual Prepará solo un guion de 15 segundos para un Reel sobre cómo cuidar una planta. Quiero tres planos, los tiempos y el sonido de cada uno. Trabajá en local.

El instalador copia siete archivos en `~/.agents/skills/estudio-audiovisual`. Si ya definiste `CODEX_HOME`, usa su subcarpeta `skills`. Para ver el destino y los archivos sin copiarlos, ejecuta `node instalar.cjs --ver`. El instalador conserva cualquier versión anterior y no modifica la configuración de Codex.

**También puedes hacerlo desde Codex.** Abre la carpeta extraída y pídele lo siguiente.

> Revisá este paquete y ejecutá node instalar.cjs para instalar la skill en mi perfil. Comprobá la instalación sin usar servicios externos.

## Probar la producción local

Para el mezclador y la prueba se requieren Node.js y [FFmpeg](https://ffmpeg.org/download.html) con libx264, AAC y filtros de audio. Instálalos en el equipo si faltan. El ZIP no incluye binarios. Con FFmpeg accesible desde la terminal, ejecuta en la misma carpeta

```sh
node probar.cjs
```

La prueba usa dos tonos para comprobar que la música baja al entrar la voz y recupera su volumen. Luego crea y decodifica un MP4 vertical de tres segundos, verifica los 72 fotogramas y limpia los archivos temporales. Funciona antes y después de instalar. Sirve para probar el equipo sin subir archivos, iniciar sesión ni gastar créditos.

Si FFmpeg está fuera del PATH, indica su ruta en la misma terminal antes de ejecutar la prueba. En PowerShell usa `$env:FFMPEG = 'C:\ruta\a\ffmpeg.exe'`. En macOS o Linux usa `export FFMPEG="/ruta/a/ffmpeg"`. Sustituye esos ejemplos por la ruta real.

## Modos de uso

- **Local.** Pide «en local, sin subir archivos» para usar solamente los recursos de tu equipo. Para guiones y planificación basta con la skill.
- **Híbrido, predeterminado.** El montaje sigue siendo local. Para generar voz, música u otros recursos instala y conecta el plugin de ElevenLabs con tu propia cuenta. Los créditos, modelos y permisos dependen de esa cuenta. Una estimación de generación puede crear un borrador remoto.
- **Generativo.** Pide explícitamente qué recursos quieres generar. El uso depende de las herramientas conectadas y del presupuesto autorizado.

Ejemplo de edición local

> $estudio-audiovisual Con mis clips y mi narración armá un Reel 9:16 y un post 4:5. Conservá los originales y usá la misma mezcla para ambos. Hacelo en local.

Ejemplo de producción híbrida

> $estudio-audiovisual Prepará un video de 20 segundos sobre la lluvia. Usá mis clips y proponé una voz en español de ElevenLabs. Antes de generar, indicame el costo y esperá mi aprobación.

El paquete no incorpora cuentas, claves ni créditos. Canva, Impeccable, Video Understanding y crear-trailer-proyecto son complementos opcionales. Algunas técnicas de animación requieren herramientas adicionales según el proyecto.

## Otras formas de instalar

Elige una sola vía para evitar duplicados.

**Copia manual.** Copia la carpeta completa `plugins/estudio-audiovisual/skills/estudio-audiovisual` en `~/.agents/skills/`. Comprueba que `~/.agents/skills/estudio-audiovisual/SKILL.md` exista. Esta vía también sirve si solo necesitas escribir guiones y no tienes Node.js.

**Plugin de Codex.** Si tu versión de la CLI incluye `codex plugin`, puedes instalar desde el repositorio con los comandos siguientes.

```sh
codex plugin marketplace add Jexxe0012/estudio-audiovisual --ref v1.0.0
codex plugin add estudio-audiovisual@jexxe-audiovisual
```

Para instalar el plugin desde el ZIP, conserva la carpeta extraída en su ubicación definitiva, incluido el directorio oculto `.agents`. Desde esa carpeta ejecuta

```sh
codex plugin marketplace add .
codex plugin add estudio-audiovisual@jexxe-audiovisual
codex plugin list -m jexxe-audiovisual
```

Busca `Estudio audiovisual` en el selector de skills de Codex. La instalación como plugin puede mostrar el nombre con un prefijo.

## Actualizar o desinstalar

Con la instalación directa o manual, conserva una copia de cualquier personalización fuera de las carpetas de skills. Para actualizar, mueve la carpeta instalada a un lugar de respaldo y ejecuta el instalador de la nueva versión. Para desinstalar basta con retirarla de la ubicación de instalación. Deja intactas las carpetas donde guardaste tus videos.

Si elegiste el plugin local, usa `codex plugin remove estudio-audiovisual@jexxe-audiovisual`. Para retirar también su catálogo usa `codex plugin marketplace remove jexxe-audiovisual`.

Consulta la [guía de skills de Codex](https://developers.openai.com/codex/skills/) y la [guía de distribución de plugins](https://developers.openai.com/plugins/build/plugins) para conocer las opciones de instalación y detección.
