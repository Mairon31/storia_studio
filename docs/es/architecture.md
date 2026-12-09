# Arquitectura y motor creativo

## 1. Estructura del monorepo

| Paquete | Ruta | Responsabilidad |
|---|---|---|
| **`@storia/schema`** | `packages/schema` | Fuente única de verdad (`Zod` + TypeScript) para `project.json`, coordenadas normalizadas, helpers compartidos de proyección cámara/pantalla (`TextLayerSchema.parallaxDepth` por defecto `0`), keyframes, curvas de aceleración, **107 estilos de arte visual** (`styles.ts` + `opuscarStyles.ts`), 39 presets de subtítulos, operaciones atómicas de parcheo, recibos de edición y **esquemas de dominio de Auto Publisher / Puentes** (`publisher.ts`). |
| **`@storia/renderer`** | `packages/renderer` | Motor determinista **PixiJS v8 / WebGL2**, shaders GLSL de post-procesado y Chroma Key, `styleEngine` (incluido contorno en 8 direcciones para `c5_paper_cutout` y perfil sin grano + DOF para `c10_hybrid_2d3d`), rigs 2D articulados (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d`), escenarios procedimentales, VFX y subtítulos con karaoke palabra por palabra. |
| **`@storia/studio`** | `apps/studio` | Espacio de trabajo y editor web NLE en **React 19 + Vite** con interfaz 100 % multilenguaje en `i18next` (`en`/`es`/`pt`/`fr`), Workspace Shell minimalista con vista dedicada de **Estilos** (`StylesOverviewView.tsx`) y **Ajustes › Fuentes** (`FontsSettingsPanel.tsx` + registro reactivo `FontFace` en `lib/fonts.ts`), Editor a pantalla completa sin distracciones, Portadas WebGL2 automáticas de proyectos, suite **Auto Publisher / Calendario / Campañas / Analíticas / Cuentas**, editor de código SVG en vivo y vista `/render` para exportación headless. |
| **`@storia/server`** | `apps/server` | Servidor local **Fastify v5** (REST + WebSockets), persistencia atómica con historial `.history/`, guías `SKILL.md` nativas (`styleSkills/`) + 98 guías `STYLE.md` íntegras de Lemo-Opuscar (`data/opuscar/`), **Gestor global de fuentes offline** (`fontManager.ts` + endpoints `/api/fonts*`), **Suite TTS de 12 proveedores y Hub de Modelos Hugging Face con evaluación de hardware** (`tts.ts`, `ttsHub.ts`, `scripts/tts_local.py`), **motor de Auto Publisher** (SQLite WAL `publisher.db`, bóveda de credenciales `AES-256-GCM`, puentes **Publer / Buffer / Metricool**, **7 adaptadores OAuth 2.0 nativos**, media staging con soporte `Range`), proveedor OAuth 2.1 + CIMD, Brand Kits, Packs de comunidad, empaquetado `.storia`, actualizador Estable/Nightly y exportador Playwright → FFmpeg. |
| **`@storia/mcp`** | `apps/mcp` | Servidor **Model Context Protocol** (`stdio` y Streamable HTTP `/mcp`) con **90 herramientas** para dirección en vivo, auditoría visual, `capture_frame`, **inspección del Hub TTS y Hugging Face**, Brand Kits, miniaturas, exportación y **9 herramientas de automatización de Auto Publisher**. |
| **`@storia/desktop`** | `apps/desktop` | Aplicación nativa en **Rust (Tauri v2)** con bandeja del sistema localizada, supervisión de procesos Win32 Job Object, diálogos nativos del sistema operativo, instaladores multiplataforma y CLI `storia-launcher`. |

---

## 2. Motor de dirección de arte multi-estilo (107 skills visuales)

Los estilos viven en la sección dedicada **Estilos** del espacio principal (`StylesOverviewView.tsx`, fuera de la barra lateral del editor) y están diseñados como **skills completas de dirección de arte para IA**, no como filtros superficiales. Cada estilo combina paleta, tipografía, `renderHints` calibrados para WebGL2, rig opcional y su guía completa `SKILL.md` / `STYLE.md` expuesta en `GET /api/director/styles` y `GET /api/director/guides/*`.

![Galería de Estilos Insignia Storia y Lemo-Opuscar](../assets/screenshots/styles-customization.png)
*Vista dedicada de **Estilos** con pestañas separadas para **Insignia Storia (9)** y **Opuscar Film Library (98)**, buscador y filtro de 15 categorías.*

### Colección Insignia Storia (9 estilos nativos, `collection: "storia"`)
Cada estilo cuenta con portada SVG dedicada de `1280×720` (`apps/studio/public/style-covers/*.svg`) y su skill nativa (`apps/server/src/styleSkills/`):

| ID | Código | Estilo | Notas visuales y de motor |
|---|---|---|---|
| `storia_editorial` | `ST` | **Storia Editorial 2D** | Dirección narrativa editorial insignia (`storia-editorial.md`). |
| `a4_cozy` | `A4` | **Cozy Storytelling** | Estética cálida ilustrada + rig dedicado `cozy_minimal` (`cozy-storytelling.md`). |
| `a5_historical` | `A5` | **Historical Cartoon** | Tinta de caricatura histórica + rig dedicado `historical_cartoon` (`historical-cartoon.md`). |
| `c1_stylized_3d` | `3D` | **3D Clay & Toon Studio** | Sombreado volumétrico tipo arcilla/plastilina, brillos especulares y formas biseladas (`clay-toon-3d.md`). |
| `c2_kurzgesagt` | `KZ` | **Kurzgesagt** | Geometría vectorial plana sin contornos con divisiones luz/sombra 50/50 — instruye a montar arte original por tema en lugar de reciclar props genéricos (`kurzgesagt.md`). |
| `c5_paper_cutout` | `PAP` | **Paper Cutout** | Estética de papel recortado en capas con contorno de silueta mejorado en 8 direcciones en `StoriaRenderer.ts` (`paper-cutout.md`). |
| `c6_scitech_infographic` | `LAB` | **Sci-Tech Lab** | Infografía científica de alto contraste y diagramas técnicos de precisión (`scitech-lab.md`). |
| `c7_editorial_cutaway` | `DOC` | **Editorial Cutaway** | Cortes transversales documentales e ilustraciones con llamadas en capas (`editorial-cutaway.md`). |
| `c10_hybrid_2d3d` | `C3D` | **Cartoon & 3D World** | Personajes 2D en mundos con profundidad 3D adaptado de `mromidev/claude-animated-shorts`, con rig `cartoon_bean_2d` (cabeza tipo frijol superelipse y tinta ciruela `#241726` variable) y perfil sin grano + DOF (`cartoon-3d-world.md`). |

### Opuscar Film Library (98 estilos, `collection: "opuscar"`)
Integración íntegra de [`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar) en **15 categorías** (`opuscar_<slug>`, excluyendo `living-screencast`). Se almacena en `apps/server/data/opuscar/` con los archivos `STYLE.md`, `DIRECTOR.md`, `TECHNIQUE.md`, `CREDITS.md`, `LICENSE.txt` y `REUSE.toml`, anteponiendo un adaptador nativo de ejecución para Storia Studio. Las guías y resúmenes se distribuyen bajo **CC BY-NC 4.0** (uso no comercial) de SecondFirst Pty Ltd (LemoLab); las portadas están bajo **CC BY 4.0**.

---

## 3. Gestor global de fuentes offline (`/api/fonts`)

Implementado en `apps/server/src/fontManager.ts` (`UserFontManager`) junto al registro reactivo `FontFace` de `apps/studio/src/lib/fonts.ts` (`useInstalledFonts()`):

- **Almacenamiento:** `<modelsDir>/fonts/` con escritura atómica serializada en `manifest.json` y caché de catálogo `.catalog-cache.json` (TTL de 12 h + respaldo offline curado).
- **Servicio unificado y paridad 1:1 al exportar:** `GET /api/fonts` devuelve tanto fuentes importadas/descargadas como las OFL incluidas (`source: "bundled"`). Tanto `App.tsx` como `RenderHarness.tsx` (Chromium headless) llaman a `ensureBundledFontsLoaded()`, registrando pesos y cursivas en `document.fonts` para render 100 % offline. `ensureGoogleFontLoaded()` omite hojas CSS externas cuando la familia ya está instalada localmente.
- **Endpoints REST:** `GET /api/fonts`, `GET /api/fonts/:filename` (`X-Content-Type-Options: nosniff`), `GET /api/fonts/library/search` (Google Fonts, Fontsource Open Source y Fontshare), `POST /api/fonts/import` (individual o lote hasta 24 archivos, máx. `15 MB`, validación de extensión y *magic bytes*), `POST /api/fonts/library/install` (hasta 6 pesos por familia vía allowlist HTTPS con validación manual de redirecciones + respaldo CSS2), `PATCH /api/fonts/:id` y `DELETE /api/fonts/:id` (peso único o `?byFamily=true`).

---

## 4. Rigs, subtítulos, audio y exportación 1:1

![Inspector de personajes articulados 2D](../assets/screenshots/editor-inspector-cast.png)
*Inspector de rigs 2D con librería de poses, expresiones, keyframes de transformación, paralaje y formas de onda.*

![Parámetros del motor WebGL2 y PixiJS](../assets/screenshots/settings-render.png)
*Parámetros en **Ajustes › Renderizado**: calidad de vista previa, *Motion Blur*, ángulo de obturación, límite de caché GPU, antialiasing y *Pixel Snap*.*

- **Personajes 2D articulados (elenco opcional):** cinemática inversa (IK) en piernas y brazos apoyados en el suelo, rigs dedicados (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d`), 24 vestuarios por rol, más de 26 peinados, poses, expresiones, parpadeo/respiración orgánica automática y sprites modulares. El elenco es estrictamente opcional (`cast: []`).
- **Proyección de títulos en espacio de pantalla:** `TextLayerSchema.parallaxDepth` vale `0` por defecto usando helpers compartidos en `@storia/schema` para evitar desplazamientos o recortes en titulares centrados al mover la cámara.
- **Subtítulos, TTS y movimiento:** 39 presets estilo CapCut/Reels y Explicativos, karaoke palabra por palabra, importación `.srt`/`.vtt`, transcripción offline con Whisper, **12 proveedores TTS** (`Windows SAPI`, `macOS Say`, `Edge-TTS Neural`, `Hugging Face TTS Hub [BETA]`, `Google Gemini TTS`, `Google Cloud Chirp 3 HD`, `Piper ONNX`, `Kokoro-82M`, `ElevenLabs`, `VoiceStudio`, `OpenAI`, `API HTTP personalizada`) con puntuación de compatibilidad GPU/VRAM y gestión de runtimes Python en 1 clic, 48 transiciones con SFX sintetizados y 66 efectos temporales.
- **Librerías gratuitas integradas (sin API Key):** `Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive Audio`, `Game & Pixel Art Sprites`, `OpenMoji` y `Storia SVG Backgrounds`, con atribución automática en `credits.txt`.
- **Exportación 1:1 Playwright → FFmpeg:** renderizado paralelo con múltiples workers, desenfoque de movimiento (*sub-frame motion blur*), codificación por hardware GPU (`NVENC`, `VideoToolbox`, `VAAPI`/`QSV`) con respaldo automático a CPU (`libx264`) y masterización de audio en 2 pasadas a **`-16 LUFS` (EBU R128)**.

---

## 5. Subsistema de Auto Publisher y distribución social

Ubicado en `apps/server/src/publisher/`, el motor de Auto Publisher se ejecuta localmente dentro de `@storia/server` sin depender de ninguna base de datos en la nube:

- **Persistencia SQLite WAL (`publisher.db`):** almacena `accounts`, `bridge_integrations`, `oauth_app_configs`, `export_templates`, `metadata_templates`, `campaigns`, `scheduled_posts`, `queue_jobs`, `published_posts` y `analytics_snapshots` con `PRAGMA busy_timeout = 5000` y `PRAGMA foreign_keys = ON`.
- **Arquitectura dual de publicación:**
  - **Puentes multiplataforma (`bridgeService.ts`):** **Publer REST API v1** (subida binaria directa de MP4 hasta 200 MB), **Buffer GraphQL API** y **Metricool REST API v2**.
  - **Adaptadores nativos modulares por plataforma (`adapters/*.ts`):** **YouTube Shorts** (subida reanudable + miniaturas personalizadas), **TikTok** (envío multibloque de 10 MB), **Instagram Reels** (intercambio de tokens Meta de 60 días + URL temporal compatible con `Range`), **Facebook Reels** (tokens multipágina + subida directa), **X Video**, **LinkedIn Video** y **Pinterest Video**.
- **Programador, Campañas y Analíticas (`schedulerService.ts`, `metadataService.ts`, `analyticsService.ts`):** motor Smart Scheduler de horas pico, cola persistente de reintentos con retroceso exponencial, variaciones de metadatos IA en 5 tonos × 6 idiomas y KPIs en vivo posteriores a la publicación.

---

[← Guía rápida del editor](./editor-guide.md) · [Siguiente: Referencia técnica MCP y túneles →](./mcp-and-remote.md)
