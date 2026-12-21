# Cinefilles

**Una skill de Codex para producir y editar videos.** Crea Reels, historias, piezas educativas y cortos a partir de una idea o del material que ya tienes. Combina montaje y verificación locales con ElevenLabs opcional para narración, música y efectos.

## Licencia de uso

**Puedes cobrar por tus videos y por trabajos de edición.** La [licencia de Cinefilles](LICENSE) permite el uso personal y el uso interno en organizaciones, incluidas las adaptaciones internas. No tienes que pagar regalías a Cinefilles ni incluir créditos en tus obras. Revisa por separado los derechos de los recursos y servicios que uses.

Para vender, redistribuir o dar acceso a la herramienta como servicio necesitas autorización previa por escrito de [Jexxe0012](https://github.com/Jexxe0012). Esto incluye las copias gratuitas, las versiones modificadas y los componentes protegidos, como las instrucciones y el código. Para recomendar Cinefilles, comparte el [enlace oficial](https://github.com/Jexxe0012/cinefilles).

Consulta el texto completo antes de instalar con `npx cinefilles license`. Cada instalación incluye el archivo `LICENSE`.

## Instalar en Codex

Necesitas Node.js 20 o posterior. Elige una sola vía de instalación.

### Desde npm

```sh
npx cinefilles install
```

Esta orden descarga [Cinefilles desde npm](https://www.npmjs.com/package/cinefilles) e instala la skill en tu perfil. Si quieres instalar exactamente la versión 1.1.1, usa `npx cinefilles@1.1.1 install`. Si ya utilizas una versión anterior, `npx cinefilles@latest update` guarda una copia de respaldo antes de actualizar.

También puedes instalar la misma skill con `npm exec -- cinefilles install` o `pnpm dlx cinefilles install`.

Para verificar la instalación y probar el audio y el video con [FFmpeg](#audio-y-video-locales), ejecuta `npx cinefilles doctor`. La prueba es local y no consume créditos de ElevenLabs.

En el siguiente turno de Codex escribe `$cinefilles`. Si aún no aparece, reinicia Codex. Puedes empezar con un guion.

> $cinefilles Prepará solo el guion de un Reel de 15 segundos sobre el primer brote de una planta. Indicá qué se ve y qué se oye en cada plano. Trabajá en local.

### Desde GitHub

Esta opción requiere Git.

```sh
npx github:Jexxe0012/cinefilles#v1.1.1 install
```

### Desde el paquete descargado

En [versiones de Cinefilles](https://github.com/Jexxe0012/cinefilles/releases/tag/v1.1.1) encontrarás el paquete npm y el ZIP. Para instalar el archivo `.tgz` desde la carpeta de descargas usa

```sh
npx ./cinefilles-1.1.1.tgz install
```

Para usar el ZIP, extrae la carpeta completa y abre una terminal donde está `instalar.cjs`. Puedes ver el destino antes de instalar.

```sh
node instalar.cjs --ver
node instalar.cjs
node bin/cinefilles.cjs doctor
```

Para escribir guiones sin Node.js, copia la carpeta `plugins/cinefilles/skills/cinefilles` completa en `~/.agents/skills/`. Comprueba que el archivo `~/.agents/skills/cinefilles/SKILL.md` existe.

### Con el instalador de Codex

Pega en Codex este pedido para instalar la versión publicada en GitHub.

```text
$skill-installer Instala la skill desde https://github.com/Jexxe0012/cinefilles/tree/v1.1.1/plugins/cinefilles/skills/cinefilles
```

### Como plugin de Codex

Si utilizas la CLI de Codex y prefieres el formato de plugin, ejecuta

```sh
codex plugin marketplace add Jexxe0012/cinefilles --ref v1.1.1
codex plugin add cinefilles@jexxe-audiovisual
```

Si usas el ZIP, conserva la carpeta en su ubicación definitiva con el directorio oculto `.agents` y sustituye la primera orden por `codex plugin marketplace add .`. Busca Cinefilles en el selector de Codex. El nombre puede llevar un prefijo. El plugin se gestiona con `codex plugin` por separado de una instalación directa.

## Comandos del instalador

Sustituye `install` en la orden que elegiste por la operación deseada. Para instalar una versión distinta usa el paquete o la etiqueta de esa versión.

| Comando | Efecto |
| --- | --- |
| `install --dry-run` | Muestra los archivos y el destino sin cambiar el perfil. |
| `license` | Muestra la licencia completa sin modificar el perfil. |
| `install` | Copia la skill con su licencia. Conserva cualquier instalación distinta que ya exista. |
| `doctor` | Compara los archivos de la instalación directa con el paquete y prueba la mezcla y el video sin usar servicios externos. |
| `update` | Guarda la carpeta actual fuera de `skills` e instala la versión de la CLI que estás ejecutando. |
| `uninstall` | Retira solo la skill Cinefilles dejando un respaldo recuperable. |
| `--version` | Indica la versión de la CLI. |

La ruta normal es `~/.agents/skills/cinefilles`. Si se define `CODEX_HOME`, usa `$CODEX_HOME/skills/cinefilles`. En ausencia de esa variable también reconoce una copia en `~/.codex/skills/cinefilles`. El instalador imprime la ruta del respaldo. Para restaurarlo, retira la copia activa y devuelve la carpeta guardada a su ubicación original.

**Si usabas Estudio audiovisual**, la versión anterior se conserva con su nombre. Tras comprobar Cinefilles puedes retirar esa copia de la lista de skills para evitar duplicados. Si tienes el plugin anterior usa `codex plugin remove estudio-audiovisual@jexxe-audiovisual` antes de cambiar de versión del catálogo.

## Audio y video locales

Instala [FFmpeg](https://ffmpeg.org/download.html) con libx264, AAC y filtros de audio. Si está fuera del PATH, define `FFMPEG` con la ruta absoluta del ejecutable. La prueba `doctor` crea dos tonos, mide si la música baja y vuelve a su nivel, genera un MP4 vertical de tres segundos, decodifica sus 72 cuadros con audio y limpia los archivos temporales. Un código de salida 2 indica que la prueba de medios pasó pero los archivos de la instalación directa faltan o difieren. El diagnóstico no verifica la cuenta de ElevenLabs.

- **Local.** «$cinefilles Usá mis grabaciones para armar un Reel 9:16 y un post 4:5. Conservá los originales y la misma mezcla en ambos. Sin subir archivos».
- **Híbrido, predeterminado.** «$cinefilles Armá un video de 20 segundos sobre la lluvia. Usá mis clips y proponé una locución de ElevenLabs. Estimá los créditos y esperá mi aprobación para generar».
- **Generativo.** Indica qué planos, música o efectos deseas crear y el presupuesto disponible.

## Privacidad y revisión

La CLI no incluye dependencias npm ni scripts automáticos de instalación. El instalador usa módulos de Node.js y copia archivos locales. Los gestores necesitan conexión para descargar el paquete. Puedes revisar [el instalador](instalar.cjs), [el mezclador](plugins/cinefilles/skills/cinefilles/scripts/mezclar.cjs) y [las instrucciones de la skill](plugins/cinefilles/skills/cinefilles/SKILL.md).

Cada persona conecta su propia cuenta de ElevenLabs si decide utilizarla. El paquete no contiene cuentas, claves ni créditos. Una estimación de generación puede crear un borrador remoto. Canva, Impeccable, Video Understanding y la skill para tráileres son opcionales.

Para verificar el código fuente en una copia del repositorio, ejecuta `node --test test/cli.test.cjs` y `node probar.cjs`. La segunda orden requiere FFmpeg.
