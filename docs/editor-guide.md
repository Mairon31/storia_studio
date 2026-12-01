# Guía rápida del editor y flujos de trabajo

Esta guía resume las herramientas principales dentro de **Storia Studio** para editar proyectos manualmente o refinar los videos que ensambla tu asistente IA por MCP.

---

## 1. Paneles del espacio de trabajo

| Pestaña lateral | Qué puedes hacer |
|---|---|
| **Escenas** | Crear, reordenar, duplicar y ajustar duración, ambiente (*mood*), transiciones y encuadre de cámara por escena. |
| **Assets** | Importar archivos propios (`SVG`, `PNG`, `JPG`, `WebP`, `GIF`, audio y fuentes `.ttf`/`.otf`/`.woff2`), activar escalado *Pixel-Art* (`nearest`) y abrir el **Editor de Código SVG en vivo**. |
| **Vectores** | Buscar e importar millones de recursos gratuitos (`Openverse`, `Iconify`, `Game & Pixel Art Sprites`, `OpenMoji`, `Wikimedia Commons` y fondos SVG incluidos). |
| **Audio** | Importar tus propios **Audios, SFX y Música** (con selector nativo o arrastrar y soltar) y buscar en librerías gratuitas o en **Mis Audios / Local**. |
| **Voz TTS** | Sintetizar narración desde texto o directamente desde tus subtítulos (en bloque agrupado o clip individual sincronizado) con voces offline o en la nube. |
| **Transic.** | Aplicar 40 transiciones estilo CapCut con efectos de sonido procedimentales sincronizados. |
| **Efectos** | Añadir 49 efectos temporales sobre la línea de tiempo (zooms, flashes, sacudidas, glitches, enfoque). |
| **Elenco** | Crear personajes 2D articulados con vestuarios por rol, peinados, sombreros, gafas, poses e IK. |
| **Subs** | Editar subtítulos, importar `.srt`/`.vtt`, transcribir audio offline con **Whisper** y elegir entre 36 presets estilo Reels/CapCut con karaoke palabra por palabra. |
| **Look** | Activar shaders GPU WebGL2 (`PSX 1998`, `Pixel Art`, `Cinematic`, `Noir`, halation, grano, viñeta) y restaurar snapshots desde los recibos de edición. |
| **Estilos** | Cambiar entre los **23 estilos de animación integrales** transformando todo el proyecto al instante. |

---

## 2. Importar tus propios audios, SFX y música

Desde la pestaña **Audio** (panel izquierdo):

1. Selecciona la pista destino: **SFX**, **Música**, **Voz** o **Ambiente**.
2. Pulsa **Elegir archivos o arrastrar aquí** o arrastra uno o varios archivos directamente sobre la tarjeta.
3. Formatos compatibles: `MP3`, `WAV`, `M4A`, `AAC`, `AIFF`, `CAF`, `OGG`, `OPUS`, `FLAC` y `WebM`.
4. Storia Studio detecta la **duración real**, crea automáticamente la pista correspondiente si no existe e inserta los clips en la posición actual del cursor.
5. Si dejas marcada la casilla **Guardar en Mis Audios**, el archivo queda guardado en `<modelsDir>/user-audio/` para reutilizarlo desde cualquier proyecto bajo el filtro **Mis Audios / Local**.

> **Compatibilidad garantizada en macOS:** los formatos que WebKit/Safari no decodifica de forma nativa (como `.ogg`, `.opus`, `.aiff` o `.caf`) se convierten automáticamente a `WAV 48 kHz estéreo` al importarse.

---

## 3. Línea de tiempo y mezcla de audio

- **Imán (*Snap*):** alinea clips, escenas, capas, marcadores y subtítulos automáticamente con precisión de fotograma.
- **Curvas de Fade In / Fade Out:** arrastra las esquinas superiores de cualquier clip de audio para ajustar desvanecimientos suaves (`smooth`, `linear`, `exp`, `log`).
- **Auto-Ducking:** reduce automáticamente el volumen de la música cuando entra la pista de voz principal.
- **Procesamiento DSP en 1 clic:** selecciona un clip en el Inspector para aplicar reducción de ruido (*denoise*), mejora de voz, recorte de silencios o normalización a `-16 LUFS`.

---

## 4. Atajos de teclado esenciales

| Atajo | Acción |
|---|---|
| `Espacio` | Reproducir / Pausar vista previa a 60 FPS |
| `←` / `→` | Avanzar o retroceder 1 fotograma exacto |
| `Shift + ←` / `→` | Saltar 5 fotogramas |
| `Ctrl + Z` / `Ctrl + Shift + Z` | Deshacer / Rehacer operación atómica |
| `Ctrl + S` | Guardar proyecto inmediatamente en disco |
| `Ctrl + E` | Abrir ventana de exportación MP4 |
| `Ctrl + Rueda` | Acercar / alejar zoom de la vista previa |

---

## 5. Exportación 1:1 a MP4

1. Pulsa `Ctrl + E` o haz clic en **Exportar** en la barra superior.
2. Elige resolución (`720p`, `1080p`, `2K` o `4K`), FPS (`24`, `30`, `60`) y calidad.
3. Deja el codificador en **Auto**: usará **NVIDIA NVENC** si tu GPU lo soporta o **CPU (`libx264`)** automáticamente.
4. Opcionalmente activa *Motion Blur* sub-fotograma y la exportación simultánea del archivo `.srt`.
5. Al terminar, el MP4 queda en `<projectsDir>/<proyecto>/exports/` masterizado en dos pasadas a **`-16 LUFS` (EBU R128)**.

---

[← Primeros pasos](./getting-started.md) · [Siguiente: Tutorial paso a paso con IA (MCP) →](./mcp-tutorial.md)
