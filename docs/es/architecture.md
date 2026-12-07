# Arquitectura y motor creativo

## 1. Estructura del monorepo

| Paquete | Ruta | Responsabilidad |
|---|---|---|
| **`@storia/schema`** | `packages/schema` | Fuente única de verdad (`Zod` + TypeScript) para `project.json`, coordenadas normalizadas, keyframes, curvas de aceleración, 23 estilos de animación, 36 presets de subtítulos, operaciones atómicas de parcheo, recibos de edición y **esquemas de dominio de Auto Publisher / Puentes** (`publisher.ts`). |
| **`@storia/renderer`** | `packages/renderer` | Motor determinista **PixiJS v8 / WebGL2**, shaders GLSL de post-procesado y Chroma Key, `styleEngine`, rigs 2D articulados, escenarios procedimentales, VFX y subtítulos con karaoke palabra por palabra. |
| **`@storia/studio`** | `apps/studio` | Espacio de trabajo y editor web NLE en **React 19 + Vite** con interfaz 100 % multilenguaje en `i18next` (`en`/`es`/`pt`/`fr`), Workspace Shell minimalista, Editor a pantalla completa sin distracciones, Portadas WebGL2 automáticas de proyectos, suite **Auto Publisher / Calendario / Campañas / Analíticas / Cuentas**, editor de código SVG en vivo y vista `/render` para exportación headless. |
| **`@storia/server`** | `apps/server` | Servidor local **Fastify v5** (REST + WebSockets), persistencia atómica con historial `.history/`, **Suite TTS de 12 proveedores y Hub de Modelos Hugging Face con evaluación de hardware** (`tts.ts`, `ttsHub.ts`, `scripts/tts_local.py`), **motor de Auto Publisher** (SQLite WAL `publisher.db`, bóveda de credenciales `AES-256-GCM`, puentes **Publer / Buffer / Metricool**, **7 adaptadores OAuth 2.0 nativos**, media staging con soporte `Range`), proveedor OAuth 2.1 + CIMD, Brand Kits, Packs de comunidad, empaquetado `.storia`, actualizador Estable/Nightly y exportador Playwright → FFmpeg. |
| **`@storia/mcp`** | `apps/mcp` | Servidor **Model Context Protocol** (`stdio` y Streamable HTTP `/mcp`) con **90 herramientas** para dirección en vivo, auditoría visual, `capture_frame`, **inspección del Hub TTS y Hugging Face**, Brand Kits, miniaturas, exportación y **9 herramientas de automatización de Auto Publisher**. |
| **`@storia/desktop`** | `apps/desktop` | Aplicación nativa en **Rust (Tauri v2)** con bandeja del sistema localizada, supervisión de procesos Win32 Job Object, diálogos nativos del sistema operativo, instaladores multiplataforma y CLI `storia-launcher`. |

---

## 2. Motor Multi-Estilo (28 estilos de animación integrales)

![Galería del motor multi-estilo en vivo](../assets/screenshots/styles-customization.png)
*Selector multi-estilo WebGL2 en tiempo real (`3D Clay`, `Kurzgesagt`, `Anime Cel`, `Retro PSX 1998`, `Paper Cutout`, `Sci-Tech`, `HD-2D / 2.5D Diorama`).*

Al cambiar el estilo de animación de un proyecto, todo el fotograma se actualiza en tiempo real: personajes, escenarios procedimentales, sprites, formas vectoriales, tipografía, subtítulos y shaders WebGL2.

### Familia `Studio Pro` (5 estilos)
- **`c1_stylized_3d` (3D Clay & Toon Studio):** sombreado volumétrico tipo arcilla/plastilina, brillos especulares, formas biseladas y títulos extruidos.
- **`c2_kurzgesagt` (Kurzgesagt Science Vector):** geometría plana limpia sin contornos negros, divisiones luz/sombra 50/50 y fondos espaciales.
- **`c3_anime_cel` (Anime Cel-Shaded):** cel-shading en dos tonos, ojos con doble destello, halos de luz en el cabello y cielos soleados.
- **`c4_retro_psx` (Retro PSX 1998 3D):** renderizado low-poly facetado, muestreo `nearest` forzado y shader CRT/PSX a 240p (dithering Bayer 4×4, sangrado de color NTSC y scanlines).
- **`c5_paper_cutout` (Paper Cutout Craft):** bordes blancos de recorte tipo sticker en personajes, sprites, formas y texto con sombras paralelas en capas y grano de fibra de papel.

### Familias `Storia`, `Code Engine B1–B8` y `Model Engine A1–A8` (18 estilos)
Incluyen **Storia Editorial**, **Pixel Theater 16-bit** (`b7_pixel_theater`), **Rubber Hose 1930s** (`a7`), **Amber Noir**, **Ghibli Sky**, **Greek Mythology** (`b8`), **Hand-Drawn**, **Retro TV**, **Thriller**, **Modern Pop** y las gramáticas Stickman A1–A8 / B1–B8.

---

## 3. Rigs, subtítulos, audio y exportación 1:1

![Inspector de personajes articulados 2D](../assets/screenshots/editor-inspector-cast.png)
*Inspector de rigs 2D con librería de poses, expresiones, keyframes de transformación, paralaje y formas de onda.*

![Parámetros del motor WebGL2 y PixiJS](../assets/screenshots/settings-render.png)
*Parámetros en **Ajustes › Renderizado**: calidad de vista previa, *Motion Blur*, ángulo de obturación, límite de caché GPU, antialiasing y *Pixel Snap*.*

- **Personajes 2D articulados:** cinemática inversa (IK) en piernas y brazos apoyados en el suelo, 24 vestuarios por rol, más de 26 peinados, poses, expresiones, parpadeo/respiración orgánica automática y sprites modulares.
- **Subtítulos, TTS y movimiento:** 39 presets estilo CapCut/Reels y Explicativos, karaoke palabra por palabra, importación `.srt`/`.vtt`, transcripción offline con Whisper, **12 proveedores TTS** (`Windows SAPI`, `macOS Say`, `Edge-TTS Neural`, `Hugging Face TTS Hub [BETA]`, `Google Gemini TTS`, `Google Cloud Chirp 3 HD`, `Piper ONNX`, `Kokoro-82M`, `ElevenLabs`, `VoiceStudio`, `OpenAI`, `API HTTP personalizada`) con puntuación de compatibilidad GPU/VRAM y gestión de runtimes Python en 1 clic, 48 transiciones con SFX sintetizados y 66 efectos temporales.
- **Librerías gratuitas integradas (sin API Key):** `Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive Audio`, `Game & Pixel Art Sprites`, `OpenMoji` y `Storia SVG Backgrounds`, con atribución automática en `credits.txt`.
- **Exportación 1:1 Playwright → FFmpeg:** renderizado paralelo con múltiples workers, desenfoque de movimiento (*sub-frame motion blur*), codificación por hardware GPU (`NVENC`, `VideoToolbox`, `VAAPI`/`QSV`) con respaldo automático a CPU (`libx264`) y masterización de audio en 2 pasadas a **`-16 LUFS` (EBU R128)**.

---

## 4. Subsistema de Auto Publisher y distribución social

Ubicado en `apps/server/src/publisher/`, el motor de Auto Publisher se ejecuta localmente dentro de `@storia/server` sin depender de ninguna base de datos en la nube:

- **Persistencia SQLite WAL (`publisher.db`):** almacena `accounts`, `bridge_integrations`, `oauth_app_configs`, `export_templates`, `metadata_templates`, `campaigns`, `scheduled_posts`, `queue_jobs`, `published_posts` y `analytics_snapshots` con `PRAGMA busy_timeout = 5000` y `PRAGMA foreign_keys = ON`.
- **Arquitectura dual de publicación:**
  - **Puentes multiplataforma (`bridgeService.ts`):** **Publer REST API v1** (subida binaria directa de MP4 hasta 200 MB), **Buffer GraphQL API** y **Metricool REST API v2**.
  - **Adaptadores nativos modulares por plataforma (`adapters/*.ts`):** **YouTube Shorts** (subida reanudable + miniaturas personalizadas), **TikTok** (envío multibloque de 10 MB), **Instagram Reels** (intercambio de tokens Meta de 60 días + URL temporal compatible con `Range`), **Facebook Reels** (tokens multipágina + subida directa), **X Video**, **LinkedIn Video** y **Pinterest Video**.
- **Programador, Campañas y Analíticas (`schedulerService.ts`, `metadataService.ts`, `analyticsService.ts`):** motor Smart Scheduler de horas pico, cola persistente de reintentos con retroceso exponencial, variaciones de metadatos IA en 5 tonos × 6 idiomas y KPIs en vivo posteriores a la publicación.

---

[← Guía rápida del editor](./editor-guide.md) · [Siguiente: Referencia técnica MCP y túneles →](./mcp-and-remote.md)
