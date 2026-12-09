# Guía rápida del editor y flujos de trabajo

Esta guía cubre el espacio de trabajo unificado, las portadas de proyectos y las herramientas principales de edición dentro de **Storia Studio**, tanto si creas manualmente como si refinas los videos ensamblados en vivo por tu asistente de IA mediante MCP.

---

## 1. Espacio de trabajo unificado y editor sin distracciones

![Panel unificado de proyectos](../assets/screenshots/home-dashboard.png)
*Espacio de trabajo unificado con acceso directo a **Proyectos**, **Assets**, **IA y MCP**, **Publisher**, **Calendario**, **Analíticas** y **Cuentas**.*

![Editor WebGL2 a pantalla completa sin distracciones](../assets/screenshots/editor-workspace.png)
*Editor sin distracciones: barra lateral izquierda, visor WebGL2 a 60 FPS, **Inspector** derecho (transformación, tiempo, easing, tipografía) y timeline multipista con formas de onda.*

Storia Studio separa la gestión del espacio de trabajo de la edición de video a pantalla completa:

- **Barra lateral del espacio de trabajo** — barra minimalista que ofrece acceso instantáneo en 1 clic a **Proyectos**, **Estilos**, **Editor**, **Assets**, **IA y MCP**, **Publicador**, **Calendario**, **Analíticas** y **Cuentas**.
- **Vista dedicada de Estilos (*Overview*)** — explora los **107 estilos de arte visual y dirección IA** directamente desde la pantalla principal (**Insignia Storia (9)** con portadas SVG de `1280×720` y **Opuscar Film Library (98)** con buscador y filtro de 15 categorías) sin saturar la barra del Editor. Crea un proyecto nuevo o revisa el brief completo de dirección de arte antes de entrar al Editor.
- **Editor a pantalla completa sin distracciones** — siempre que abres un proyecto en el **Editor**, la barra lateral del espacio de trabajo **se oculta automáticamente**, entregando el 100 % de tu pantalla al viewport WebGL2 a 60 FPS, al inspector y a la línea de tiempo multipista (haz clic en **Proyectos** en la barra superior en cualquier momento para regresar).
- **Portadas automáticas de proyectos** — cada tarjeta de proyecto muestra una vista previa visual real capturada automáticamente desde el viewport WebGL2 mientras trabajas en el Editor (o renderizada bajo demanda mediante **Miniatura / Portada**).
- **Interfaz 100 % multilenguaje** — cambia sin interrupciones entre **English**, **Español**, **Português** y **Français** desde la barra superior sin perder cambios sin guardar.

---

## 2. Paneles laterales izquierdos del editor

![Galería dedicada de Estilos con Storia Insignia y Lemo-Opuscar](../assets/screenshots/styles-customization.png)
*Explora los **9 estilos Insignia Storia** y **98 estilos de cine Lemo-Opuscar** desde la sección **Estilos** en la página principal.*

![Panel Cast e Inspector de rigs 2D](../assets/screenshots/editor-inspector-cast.png)
*Panel **Cast** junto al **Inspector** derecho con poses, expresiones, vestuario, coordenadas normalizadas (`X`/`Y`/`Escala`/`Rotación`), paralaje y keyframes.*

![Panel de subtítulos y 39 presets karaoke](../assets/screenshots/editor-subtitles.png)
*El panel **Subs** incluye 39 presets tipo CapCut/Reels, importación `.srt`/`.vtt`, ritmo TikTok y generación directa de voz TTS desde subtítulos.*

| Pestaña lateral | Qué puedes hacer |
|---|---|
| **Escenas** | Crear, reordenar, duplicar y ajustar duración, ambiente (*mood*), transiciones y encuadre de cámara por escena. |
| **Assets** | Importar archivos propios del proyecto (`SVG`, `PNG`, `JPG`, `WebP`, `GIF`, video B-roll `MP4`/`WebM`, audio y fuentes `.ttf`/`.otf`/`.woff`/`.woff2`), activar escalado *Pixel-Art* (`nearest`) y abrir el **Editor de Código SVG en vivo**. Para fuentes globales reutilizables entre proyectos, usa **Ajustes › Fuentes**. |
| **Stock y Wiki** | Buscar e insertar **fotos reales, videos stock B-roll HD MP4, retratos de figuras históricas/públicas reales, personajes de Fandom wikis e image boards SFW**: **Pexels** (API key gratuita), **Pixabay** (API key gratuita), **Wikipedia** (`ES`/`EN`/`PT`/`FR`), **Wikimedia Commons Fotos**, **Fandom Wikis** (`*.fandom.com`), **Safebooru (SFW)** y **Wallhaven (SFW)** — inserta como **tarjeta Polaroid/PiP**, **Sprite**, **Fondo** o **Video B-roll** con atribución automática en `credits.txt`. |
| **Vectores** | Buscar e importar millones de recursos gratuitos (`Openverse`, `Iconify`, `Game & Pixel Art Sprites`, `OpenMoji`, `Wikimedia Commons` y fondos SVG incluidos). |
| **Audio** | Importar tus propios **Audios, SFX y Música** (con selector nativo o arrastrar y soltar) y buscar en librerías gratuitas o en **Mis Audios / Local**. |
| **Voz TTS** | Sintetizar narración desde texto o directamente desde tus subtítulos (en bloque agrupado o sincronizada por cada subtítulo) usando **12 proveedores TTS** (**Windows SAPI**, **macOS Say**, **Edge-TTS Neural $0**, **Hugging Face TTS Hub `BETA`** — filtrado a modelos instalados, **Google Gemini TTS** con dirección de estilo, **Google Cloud Chirp 3 HD**, **Piper ONNX**, **Kokoro-82M**, **ElevenLabs**, **VoiceStudio**, **OpenAI**, **API HTTP personalizada**). Consulta **[Suite TTS y Hub de Modelos](./tts-and-model-hub.md)**. |
| **Transic.** | Aplicar **48** transiciones estilo CapCut y 3D (`depth_zoom_3d`, `card_flip_3d`, `cube_rotate_3d`, `dof_blur_cross`, `anamorphic_flare_wipe`, `parallax_wipe_25d`, `ink_brush_wipe`, `portal_vortex`) con efectos de sonido procedimentales sincronizados. |
| **Efectos** | Añadir **66** efectos temporales incluyendo cámara 3D real (`camera_orbit_3d`, `crane_reveal`, `dolly_push_3d`, `rack_focus_dof`, `parallax_sway_25d`, `cinematic_tracking`), shaders GPU (`tilt_shift_dof`, `anamorphic_bloom`, `spiderverse_halftone`, `filmic_teal_orange`) y atmósferas 3D (`volumetric_fog`, `floating_embers_3d`). |
| **Elenco** | Crear personajes 2D articulados con vestuarios por rol, peinados, sombreros, gafas, poses, parpadeo/respiración automática, IK, sombras proyectadas en perspectiva 3D y rim-light GPU. |
| **Subs** | Editar subtítulos, importar `.srt`/`.vtt`, transcribir audio offline con **Whisper** y elegir entre 39 presets CapCut/Reels y Explicativos (incluyendo **Kurzgesagt Explainer**, **Editorial Selection Box** y **Sci-Tech Acid Lime**). |
| **Look** | Activar shaders GPU WebGL2 (`PSX 1998`, `Pixel Art`, `Cinematic`, `Noir`, Tilt-Shift DoF, ACES Filmic, bloom anamórfico, halation, grano, viñeta) y restaurar snapshots desde los recibos de edición. |

> **¿Dónde está ahora Estilos?** La galería de **Estilos** ya no está dentro de la barra lateral del editor; ahora vive en su propia sección **Estilos** en la página principal de Storia Studio (`StylesOverviewView`), con **9 estilos Insignia Storia** y **98 estilos de cine Lemo-Opuscar** en 15 categorías.

---

## 3. Gestor global de fuentes offline (**Ajustes › Fuentes**)

Abre **Ajustes › Fuentes** (o pulsa **`+ Fuentes`** sobre cualquier selector tipográfico en el **Inspector** o **Subtítulos**, o desde la Paleta de Comandos `Ctrl + K`):

- **Mis fuentes (importación local):** arrastra y suelta o selecciona uno o varios archivos de fuente multi-peso (`.ttf`, `.otf`, `.woff2`, `.woff`, máx. `15 MB` c/u; selector nativo compatible con Web y Tauri Desktop). El nombre de familia, peso (`100`–`900`) y cursiva se detectan automáticamente, con opción de personalizar familia y categoría. Puedes renombrar familias, cambiar su categoría, previsualizar pesos individuales y eliminar un solo peso o la familia completa.
- **Explorar librerías gratis (sin API key):** busca y previsualiza en vivo **2,290+ fuentes gratuitas** con texto de prueba editable y deslizador de tamaño en tres fuentes:
  - **Google Fonts** (~1,995 fuentes vía Fontsource API, con respaldo directo Google Fonts CSS2)
  - **Fontshare** (100 fuentes comerciales gratuitas de Indian Type Foundry como *Satoshi*, *Clash Display*, *Cabinet Grotesk*, *General Sans* y *Switzer*)
  - **Fontsource Open Source** (~198 fuentes OFL/MIT de comunidad como *0xProto*, *Cascadia Code*, *Monaspace Neon*, *Commit Mono* y *Victor Mono*)
- **Paridad 100 % offline:** los pesos elegidos (por defecto Regular + Bold, hasta 6 pesos) se descargan en `<modelsDir>/fonts/` con índice `manifest.json` (más caché de catálogo de 12 h y selección offline curada de respaldo sin conexión). Aparecen al instante en `VisualFontPicker` (pestaña **Instaladas**, badges `LOCAL` / `OFFLINE`) y en **Brand Kits**, cargándose de forma idéntica en el visor WebGL2 y al exportar con FFmpeg headless.

---

## 4. Importar tus propios audios, SFX y música

![Panel de audio, SFX, música e importación local](../assets/screenshots/editor-audio-library.png)
*Importa tus propios archivos (`SFX`, `Música`, `Voz`, `Ambiente`) con **Guardar en Mis Audios** o busca recursos CC0/CC-BY en **Openverse** y **Wikimedia Commons**.*

![Ajustes — Configuración de librerías gratuitas](../assets/screenshots/settings-libraries.png)
*Activa o desactiva librerías sin API key (**Openverse**, **Iconify Vector Hub**, **Wallhaven**, **Safebooru**, **Wikimedia**) en **Ajustes › Librerías**.*

Abre la pestaña **Audio** en el panel izquierdo:

1. Selecciona la pista destino: **SFX**, **Música**, **Voz** o **Ambiente**.
2. Pulsa **Elegir archivos o arrastrar aquí** o arrastra uno o varios archivos directamente sobre la tarjeta.
3. Formatos compatibles: `MP3`, `WAV`, `M4A`, `AAC`, `AIFF`, `CAF`, `OGG`, `OPUS`, `FLAC` y `WebM`.
4. Storia Studio detecta la **duración exacta**, crea automáticamente la pista correspondiente si es necesario e inserta los clips en la posición actual del cursor.
5. Mantén marcada la casilla **Guardar en Mis Audios** para conservar una copia reutilizable en `<modelsDir>/user-audio/` accesible desde todos tus proyectos.

> **Compatibilidad con macOS:** los formatos que WebKit/Safari no puede decodificar de forma nativa (`.ogg`, `.opus`, `.aiff`, `.caf`) se transcodifican automáticamente a `WAV 48 kHz estéreo` al importarse.

---

## 5. Línea de tiempo, video B-Roll y mezcla de audio

![Modal de Brand Kits reutilizables](../assets/screenshots/brand-kits-modal.png)
*Guarda y aplica identidades visuales de canal (paleta, fuentes, estilo, preset de subtítulos, formato y marca de agua) en **Brand Kits**.*

![Ajustes — Motor de render WebGL2 y PixiJS](../assets/screenshots/settings-render.png)
*Configura calidad de vista previa, muestras de *Motion Blur*, ángulo de obturación (`180°`), caché GPU, antialiasing y *Pixel Snap* en **Ajustes › Renderizado**.*

![Ajustes — Interfaz e idioma](../assets/screenshots/settings-interface.png)
*Personaliza idioma, tema claro/oscuro, densidad, esquema de atajos, formas de onda y zonas seguras en **Ajustes › Interfaz e idioma**.*

- **Títulos centrados en espacio de pantalla y anclaje HUD:** las capas de texto usan `parallaxDepth = 0` por defecto para que los titulares centrados no se desplacen ni se recorten durante movimientos de cámara (con arrastre/ajuste en espacio de pantalla en el visor y corrección HUD en 1 clic desde el **Inspector** para proyectos heredados).
- **Imán (*Magnetic Snap*):** alinea clips, escenas, capas, marcadores y subtítulos con precisión exacta de fotograma.
- **Video B-Roll MP4 / WebM y Chroma Key:** añade capas de video con eliminación de fondo verde/azul (*chroma key*) en tiempo real sobre WebGL2.
- **Auto Jump-Cut y Beat Grid:** elimina silencios muertos automáticamente con `silencedetect` de FFmpeg y detecta marcadores de pulso BPM para cortes de escena rítmicos.
- **Editor de curvas (*Graph Curve Editor*):** ajusta curvas de aceleración/resorte (*easing*/*spring*) directamente sobre la línea de tiempo.
- **Auto-Ducking y DSP en 1 clic:** atenúa automáticamente la música bajo la voz y ejecuta reducción de ruido (*denoise*), mejora de voz o normalización a `-16 LUFS`.
- **Kits de Marca (*Brand Kits*) y paquetes portables `.storia`:** guarda identidades de canal (paleta, fuentes, estilo, preset de subtítulos) y exporta/importa archivos autocontenidos `.storia`.

---

## 6. Atajos de teclado esenciales

| Atajo | Acción |
|---|---|
| `Espacio` | Reproducir / Pausar vista previa a 60 FPS |
| `Ctrl + K` / `Cmd + K` | Abrir la Paleta de Comandos |
| `←` / `→` | Avanzar o retroceder 1 fotograma exacto |
| `Shift + ←` / `→` | Saltar 5 fotogramas |
| `Ctrl + Z` / `Ctrl + Shift + Z` | Deshacer / Rehacer operación atómica |
| `Ctrl + S` | Guardar proyecto inmediatamente en disco |
| `Ctrl + E` | Abrir ventana de exportación MP4 |
| `Ctrl + Rueda` | Acercar / alejar zoom de la vista previa |

---

## 7. Exportación 1:1 a MP4, portadas y publicación automática

![Modal de exportación FFmpeg 1:1 con NVENC](../assets/screenshots/export-modal.png)
*Diálogo **Exportar video (`FFmpeg 1:1`)**: relación de aspecto, resolución, FPS, perfil CRF, codificador GPU (`h264_nvenc` con fallback automático), *workers* paralelos, *Motion Blur*, `.srt` y masterización `-16 LUFS`.*

1. Pulsa `Ctrl + E` o haz clic en **Exportar MP4** en la barra superior.
2. Elige resolución (`720p`, `1080p`, `2K` o `4K`), FPS (`24`, `30`, `60`) y calidad.
3. Deja el codificador en **Auto** para usar automáticamente **NVIDIA NVENC**, **macOS VideoToolbox**, **Linux VAAPI/QSV** o **CPU (`libx264`)**.
4. Opcionalmente activa *Motion Blur* sub-fotograma y la exportación `.srt`, o genera portadas `16:9` / `9:16` / `1:1` desde **Miniatura / Portada** en la barra superior.
5. Los archivos MP4 terminados se guardan en `<projectsDir>/<proyecto>/exports/` con masterización de audio en 2 pasadas a **`-16 LUFS` (EBU R128)**.
6. ¿Listo para distribuir? Cambia a **Publicador** para autogenerar títulos/captions/hashtags con IA y publicar directamente en **YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn y Pinterest** — consulta la **[Guía de Auto Publisher](./auto-publisher.md)**.

---

[← Primeros pasos](./getting-started.md) · [Siguiente: Suite TTS y Hub de Modelos →](./tts-and-model-hub.md)
