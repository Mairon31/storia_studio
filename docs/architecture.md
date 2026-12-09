# Architecture & Creative Engine

## 1. Monorepo Structure

| Package | Path | Responsibility |
|---|---|---|
| **`@storia/schema`** | `packages/schema` | Single source of truth (`Zod` + TypeScript) for `project.json`, normalized coordinates, shared camera/screen-space projection helpers (`TextLayerSchema.parallaxDepth` default `0`), keyframes, easing curves, **107 visual art styles** (`styles.ts` + `opuscarStyles.ts`), 39 subtitle presets, atomic patch operations, edit receipts, and **Auto Publisher / Bridge domain schemas** (`publisher.ts`). |
| **`@storia/renderer`** | `packages/renderer` | Deterministic **PixiJS v8 / WebGL2** engine, GLSL post-processing & Chroma Key shaders, `styleEngine` (incl. 8-direction silhouette rim for `c5_paper_cutout` and zero-grain + DOF profile for `c10_hybrid_2d3d`), articulated 2D rigs (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d`), procedural sets, VFX, and word-level karaoke subtitles. |
| **`@storia/studio`** | `apps/studio` | **React 19 + Vite** workspace & NLE web editor with 100% `i18next` multi-language UI (`en`/`es`/`pt`/`fr`), minimalist Workspace Shell with dedicated **Styles Overview** (`StylesOverviewView.tsx`) and **Settings › Fonts** (`FontsSettingsPanel.tsx` + reactive `FontFace` registry in `lib/fonts.ts`), distraction-free full-screen Editor, automatic WebGL2 Project Cover Previews, **Auto Publisher / Calendar / Campaigns / Analytics / Accounts** suite, live SVG editor, and headless `/render` export view. |
| **`@storia/server`** | `apps/server` | Local **Fastify v5** server (REST + WebSockets), atomic persistence with `.history/` snapshots, built-in `SKILL.md` direction guides (`styleSkills/`) + 98 verbatim Lemo-Opuscar `STYLE.md` specs (`data/opuscar/`), **Global Offline Fonts Manager** (`fontManager.ts` + `/api/fonts*` endpoints), **12-provider TTS Suite & Hardware-Rated Hugging Face Model Hub** (`tts.ts`, `ttsHub.ts`, `scripts/tts_local.py`), **Auto Publisher engine** (SQLite WAL `publisher.db`, `AES-256-GCM` credential vault, **Publer / Buffer / Metricool** bridges, **7 Native OAuth 2.0 adapters**, Range-capable media staging), OAuth 2.1 + CIMD provider, Brand Kits, Community Packs, `.storia` packaging, Stable/Nightly updater, and Playwright → FFmpeg exporter. |
| **`@storia/mcp`** | `apps/mcp` | **Model Context Protocol** server (`stdio` and Streamable HTTP `/mcp`) with **90 tools** for live direction, visual auditing, `capture_frame`, **TTS Hub & Hugging Face inspection**, Brand Kits, thumbnails, export, and **9 Auto Publisher automation tools**. |
| **`@storia/desktop`** | `apps/desktop` | Native **Rust (Tauri v2)** shell with localized system tray, Win32 Job Object process supervision, native OS dialogs, cross-platform installers, and `storia-launcher` CLI. |

---

## 2. Multi-Style Art Direction Engine (107 Visual Art Skills)

Styles are presented in the dedicated **Styles Overview** workspace view (`StylesOverviewView.tsx`, moved out of the Editor left sidebar) and modeled as **complete AI art-direction skills** rather than superficial color presets. Every style pairs palette tokens, typography, calibrated WebGL2 shader `renderHints`, optional character rig selection, and a full `SKILL.md` / `STYLE.md` directing brief served via `GET /api/director/styles` and `GET /api/director/guides/*`.

![Visual Art Styles Overview featuring Flagship Storia and Lemo-Opuscar film styles](./assets/screenshots/styles-customization.png)
*Dedicated **Styles Overview** separating the **9 Flagship Storia** styles and the **98 Lemo-Opuscar** film styles with search and 15-category filtering.*

### Flagship Storia Collection (9 native styles, `collection: "storia"`)
Each flagship ships with a bespoke `1280×720` SVG cover (`apps/studio/public/style-covers/*.svg`) and an in-depth native art-direction skill (`apps/server/src/styleSkills/`):

| ID | Code | Style | Key Visual & Engine Notes |
|---|---|---|---|
| `storia_editorial` | `ST` | **Storia Editorial 2D** | Flagship editorial narrative craft (`storia-editorial.md`). |
| `a4_cozy` | `A4` | **Cozy Storytelling** | Warm storybook aesthetics + dedicated `cozy_minimal` rig (`cozy-storytelling.md`). |
| `a5_historical` | `A5` | **Historical Cartoon** | Period cartoon ink & parchment atmosphere + dedicated `historical_cartoon` rig (`historical-cartoon.md`). |
| `c1_stylized_3d` | `3D` | **3D Clay & Toon Studio** | Tactile volumetric clay shading, specular highlights, and beveled elements (`clay-toon-3d.md`). |
| `c2_kurzgesagt` | `KZ` | **Kurzgesagt** | Lineless geometric flat vector design with 50/50 light/shadow splits — guides original topic-specific art rather than recycling stock sprites (`kurzgesagt.md`). |
| `c5_paper_cutout` | `PAP` | **Paper Cutout** | Layered papercraft aesthetic with upgraded 8-direction silhouette rim in `StoriaRenderer.ts` (`paper-cutout.md`). |
| `c6_scitech_infographic` | `LAB` | **Sci-Tech Lab** | High-contrast scientific infographic & precision diagram craft (`scitech-lab.md`). |
| `c7_editorial_cutaway` | `DOC` | **Editorial Cutaway** | Cross-section documentary illustrations & layered callouts (`editorial-cutaway.md`). |
| `c10_hybrid_2d3d` | `C3D` | **Cartoon & 3D World** | Hybrid 2D characters inside 3D-feeling depth spaces adapted from `mromidev/claude-animated-shorts`, featuring the `cartoon_bean_2d` superellipse bean-head rig with variable-width `#241726` plum ink and a zero-grain + DOF profile (`cartoon-3d-world.md`). |

### Lemo-Opuscar Film Library (98 styles, `collection: "opuscar"`)
Integrated verbatim from [`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar) across **15 categories** (`opuscar_<slug>`, excluding `living-screencast`). Stored in `apps/server/data/opuscar/` with full `STYLE.md`, `DIRECTOR.md`, `TECHNIQUE.md`, `CREDITS.md`, `LICENSE.txt`, and `REUSE.toml`, served with a prepended Storia Studio Native Execution Adapter. Documentation & extracted summaries are licensed under **CC BY-NC 4.0** (non-commercial) by SecondFirst Pty Ltd (LemoLab); cover frames are licensed under **CC BY 4.0**.

---

## 3. Global Offline Fonts Manager (`/api/fonts`)

Implemented in `apps/server/src/fontManager.ts` (`UserFontManager`) and paired with the reactive `FontFace` registry in `apps/studio/src/lib/fonts.ts` (`useInstalledFonts()`):

- **Storage:** `<modelsDir>/fonts/` with atomic `manifest.json` updates (serialized via an internal write queue) and `.catalog-cache.json` (12-hour TTL plus curated offline fallback).
- **Unified Serving & 1:1 Export Parity:** `GET /api/fonts` returns both user-installed/downloaded fonts and bundled OFL fonts (`source: "bundled"`). Both live `App.tsx` and headless Chromium `RenderHarness.tsx` call `ensureBundledFontsLoaded()`, registering multi-weight/italic `FontFace` descriptors so WebGL2 preview and FFmpeg export match 100% offline. `ensureGoogleFontLoaded()` automatically skips remote stylesheet injection when a family is already installed locally.
- **REST Surface:**
  - `GET /api/fonts` — unified list of installed and bundled fonts (`bundledCount`, `installedCount`, `fontsDir`).
  - `GET /api/fonts/:filename` — serves bundled OFL font first, then verified user font binary (`font/woff2`, `font/woff`, `font/otf`, `font/ttf`, `X-Content-Type-Options: nosniff`).
  - `GET /api/fonts/library/search` — queries cached **Google Fonts** (`type === "google"` via Fontsource), **Fontsource Open Source**, and **Fontshare** catalogs (`q`, `source`, `category`, `subset`, `page`, `pageSize`, `refresh`).
  - `POST /api/fonts/import` — single or batch (up to 24 files) base64 upload with extension allowlist, binary magic-byte validation, `15 MB` cap, and filename metadata inference.
  - `POST /api/fonts/library/install` — downloads up to 6 selected weights (`.woff2` → `.ttf` → `.woff`) through an HTTPS CDN allowlist with manual per-hop redirect checking (plus Google Fonts CSS2 fallback).
  - `PATCH /api/fonts/:id` — updates family name and category (single weight or `byFamily: true`).
  - `DELETE /api/fonts/:id` — removes a weight or full family (`?byFamily=true`) and unlinks unreferenced files.

---

## 4. Rigs, Subtitles, Audio & 1:1 Export

- **Articulated 2D characters (optional cast):** grounded leg & arm IK, specialized style rigs (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d`), 24 role wardrobes, 26+ hairstyles, poses, expressions, organic auto-blink/breathing, and modular sprites. Casting is strictly optional (`cast: []`) when diagrams, environments, or cutaways better fit the scene.
- **Screen-space title projection:** `TextLayerSchema.parallaxDepth` defaults to `0` using shared projection helpers in `@storia/schema` so centered titles do not drift or clip during camera panning and zooming.
- **Subtitles, TTS & motion:** 39 CapCut/Reels & Explainer presets, word-by-word karaoke, `.srt`/`.vtt` import, offline Whisper transcription, **12 TTS providers** (`Windows SAPI`, `macOS Say`, `Edge-TTS Neural`, `Hugging Face TTS Hub [BETA]`, `Google Gemini TTS`, `Google Cloud Chirp 3 HD`, `Piper ONNX`, `Kokoro-82M`, `ElevenLabs`, `VoiceStudio`, `OpenAI`, `Custom HTTP API`) with hardware/VRAM compatibility scoring and 1-click Python runtime management, 48 transitions with synthesized SFX, and 66 timed effects.
- **Built-in free libraries (no API key):** `Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive Audio`, `Game & Pixel Art Sprites`, `OpenMoji`, and `Storia SVG Backgrounds`, with automatic `credits.txt` attribution.
- **1:1 Playwright → FFmpeg export:** multi-worker parallel rendering, sub-frame motion blur, hardware GPU encoding (`NVENC`, `VideoToolbox`, `VAAPI`/`QSV`) with automatic CPU fallback (`libx264`), and 2-pass **`-16 LUFS` (EBU R128)** audio mastering.

![Articulated 2D character rig cast and Inspector parameters](./assets/screenshots/editor-inspector-cast.png)
*Articulated 2D rig inspector with pose library, facial expression cues, transform keyframes, parallax depth, and timeline audio waveforms.*

![WebGL2 and PixiJS Rendering Engine settings](./assets/screenshots/settings-render.png)
*Rendering engine parameters (`Settings › Rendering`): live preview scale, sub-frame motion blur samples, shutter angle, GPU texture cache limit, antialiasing, and Pixel Snap.*

---

## 5. Auto Publisher & Social Distribution Subsystem

Located in `apps/server/src/publisher/`, the Auto Publisher engine runs locally inside `@storia/server` with zero cloud database dependency:

- **SQLite WAL Persistence (`publisher.db`):** stores `accounts`, `bridge_integrations`, `oauth_app_configs`, `export_templates`, `metadata_templates`, `campaigns`, `scheduled_posts`, `queue_jobs`, `published_posts`, and `analytics_snapshots` with `PRAGMA busy_timeout = 5000` and `PRAGMA foreign_keys = ON`.
- **Dual Publishing Architecture:**
  - **Multi-Platform Bridges (`bridgeService.ts`):** **Publer REST API v1** (direct binary MP4 upload up to 200 MB), **Buffer GraphQL API**, and **Metricool REST API v2**.
  - **Modular Native Platform Adapters (`adapters/*.ts`):** **YouTube Shorts** (resumable upload + custom thumbnails), **TikTok** (10 MB multi-chunk streaming), **Instagram Reels** (Meta 60-day token exchange + staged Range URL), **Facebook Reels** (multi-Page tokens + direct upload), **X Video**, **LinkedIn Video**, and **Pinterest Video**.
- **Scheduler, Campaigns & Analytics (`schedulerService.ts`, `metadataService.ts`, `analyticsService.ts`):** Smart Scheduler peak-time engine, persistent retry queue with exponential backoff, AI metadata variations in 5 tones × 6 languages, and live post-publication KPIs.

---

[← Editor Quick Guide](./editor-guide.md) · [Next: MCP Technical Reference →](./mcp-and-remote.md)
