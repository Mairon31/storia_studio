# Architecture & Creative Engine

## 1. Monorepo Structure

| Package | Path | Responsibility |
|---|---|---|
| **`@storia/schema`** | `packages/schema` | Single source of truth (`Zod` + TypeScript) for `project.json`, normalized coordinates, keyframes, easing curves, 23 animation styles, 36 subtitle presets, atomic patch operations, edit receipts, and **Auto Publisher / Bridge domain schemas** (`publisher.ts`). |
| **`@storia/renderer`** | `packages/renderer` | Deterministic **PixiJS v8 / WebGL2** engine, GLSL post-processing & Chroma Key shaders, `styleEngine`, articulated 2D rigs, procedural sets, VFX, and word-level karaoke subtitles. |
| **`@storia/studio`** | `apps/studio` | **React 19 + Vite** workspace & NLE web editor with 100% `i18next` multi-language UI (`en`/`es`/`pt`/`fr`), minimalist Workspace Shell, distraction-free full-screen Editor, automatic WebGL2 Project Cover Previews, **Auto Publisher / Calendar / Campaigns / Analytics / Accounts** suite, live SVG editor, and headless `/render` export view. |
| **`@storia/server`** | `apps/server` | Local **Fastify v5** server (REST + WebSockets), atomic persistence with `.history/` snapshots, **12-provider TTS Suite & Hardware-Rated Hugging Face Model Hub** (`tts.ts`, `ttsHub.ts`, `scripts/tts_local.py`), **Auto Publisher engine** (SQLite WAL `publisher.db`, `AES-256-GCM` credential vault, **Publer / Buffer / Metricool** bridges, **7 Native OAuth 2.0 adapters**, Range-capable media staging), OAuth 2.1 + CIMD provider, Brand Kits, Community Packs, `.storia` packaging, Stable/Nightly updater, and Playwright → FFmpeg exporter. |
| **`@storia/mcp`** | `apps/mcp` | **Model Context Protocol** server (`stdio` and Streamable HTTP `/mcp`) with **90 tools** for live direction, visual auditing, `capture_frame`, **TTS Hub & Hugging Face inspection**, Brand Kits, thumbnails, export, and **9 Auto Publisher automation tools**. |
| **`@storia/desktop`** | `apps/desktop` | Native **Rust (Tauri v2)** shell with localized system tray, Win32 Job Object process supervision, native OS dialogs, cross-platform installers, and `storia-launcher` CLI. |

---

## 2. Multi-Style Engine (28 Full-Pipeline Styles)

Switching a project's animation style updates the entire frame in real time: characters, procedural sets, sprites, vector shapes, typography, subtitles, and WebGL2 shaders.

![Multi-Style Animation Engine gallery inside the Editor](./assets/screenshots/styles-customization.png)
*Live WebGL2 multi-style switcher (`3D Clay`, `Kurzgesagt`, `Anime Cel`, `Retro PSX 1998`, `Paper Cutout`, `Sci-Tech`, `HD-2D / 2.5D Diorama`, and more).*

### `Studio Pro` Family (5 styles)
- **`c1_stylized_3d` (3D Clay & Toon Studio):** volumetric clay shading, specular highlights, beveled shapes, and extruded titles.
- **`c2_kurzgesagt` (Kurzgesagt Science Vector):** full `promptmetrics/video-skill` design-token parity — lineless flat geometry with 50/50 light/shadow splits, 4 topic worlds (`kurzgesagt_cosmos`, `kurzgesagt_ocean`, `kurzgesagt_biology`, `kurzgesagt_energy`), 8 educational vector sprites (`kurzgesagt_bird`, `lightbulb`, `atom`, `dna`, `airplane`, `gear`, `brain`, `earth`), 6 data-viz shapes (`force_arrow`, `bar_chart`, `line_chart`, `progress_bar`, `zoom_circle`, `leader_callout`), `kurzgesagt_card`, `kurzgesagt_clean` subtitles, and built-in `c2-kurzgesagt.md` direction guide.
- **`c3_anime_cel` (Anime Cel-Shaded):** two-tone cel shading, dual-highlight eyes, hair rim halos, and sunlit skies.
- **`c4_retro_psx` (Retro PSX 1998 3D):** faceted low-poly rendering, forced `nearest` sampling, and 240p CRT/PSX shader (4×4 Bayer dithering, NTSC color bleed, and scanlines).
- **`c5_paper_cutout` (Paper Cutout Craft):** white sticker cutout borders on characters, sprites, shapes, and text with layered drop shadows and paper fiber grain.

### `Storia`, `Code Engine B1–B8`, and `Model Engine A1–A8` Families (18 styles)
Includes **Storia Editorial**, **Pixel Theater 16-bit** (`b7_pixel_theater`), **Rubber Hose 1930s** (`a7`), **Amber Noir**, **Ghibli Sky**, **Greek Mythology** (`b8`), **Hand-Drawn**, **Retro TV**, **Thriller**, **Modern Pop**, and Stickman A1–A8 / B1–B8 grammars.

---

## 3. Rigs, Subtitles, Audio & 1:1 Export

- **Articulated 2D characters:** grounded leg & arm IK, 24 role wardrobes, 26+ hairstyles, poses, expressions, organic auto-blink/breathing, and modular sprites.
- **Subtitles, TTS & motion:** 39 CapCut/Reels & Explainer presets, word-by-word karaoke, `.srt`/`.vtt` import, offline Whisper transcription, **12 TTS providers** (`Windows SAPI`, `macOS Say`, `Edge-TTS Neural`, `Hugging Face TTS Hub [BETA]`, `Google Gemini TTS`, `Google Cloud Chirp 3 HD`, `Piper ONNX`, `Kokoro-82M`, `ElevenLabs`, `VoiceStudio`, `OpenAI`, `Custom HTTP API`) with hardware/VRAM compatibility scoring and 1-click Python runtime management, 48 transitions with synthesized SFX, and 66 timed effects.
- **Built-in free libraries (no API key):** `Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive Audio`, `Game & Pixel Art Sprites`, `OpenMoji`, and `Storia SVG Backgrounds`, with automatic `credits.txt` attribution.
- **1:1 Playwright → FFmpeg export:** multi-worker parallel rendering, sub-frame motion blur, hardware GPU encoding (`NVENC`, `VideoToolbox`, `VAAPI`/`QSV`) with automatic CPU fallback (`libx264`), and 2-pass **`-16 LUFS` (EBU R128)** audio mastering.

![Articulated 2D character rig cast and Inspector parameters](./assets/screenshots/editor-inspector-cast.png)
*Articulated 2D rig inspector with pose library, facial expression cues, transform keyframes, parallax depth, and timeline audio waveforms.*

![WebGL2 and PixiJS Rendering Engine settings](./assets/screenshots/settings-render.png)
*Rendering engine parameters (`Settings › Rendering`): live preview scale, sub-frame motion blur samples, shutter angle, GPU texture cache limit, antialiasing, and Pixel Snap.*

---

## 4. Auto Publisher & Social Distribution Subsystem

Located in `apps/server/src/publisher/`, the Auto Publisher engine runs locally inside `@storia/server` with zero cloud database dependency:

- **SQLite WAL Persistence (`publisher.db`):** stores `accounts`, `bridge_integrations`, `oauth_app_configs`, `export_templates`, `metadata_templates`, `campaigns`, `scheduled_posts`, `queue_jobs`, `published_posts`, and `analytics_snapshots` with `PRAGMA busy_timeout = 5000` and `PRAGMA foreign_keys = ON`.
- **Dual Publishing Architecture:**
  - **Multi-Platform Bridges (`bridgeService.ts`):** **Publer REST API v1** (direct binary MP4 upload up to 200 MB), **Buffer GraphQL API**, and **Metricool REST API v2**.
  - **Modular Native Platform Adapters (`adapters/*.ts`):** **YouTube Shorts** (resumable upload + custom thumbnails), **TikTok** (10 MB multi-chunk streaming), **Instagram Reels** (Meta 60-day token exchange + staged Range URL), **Facebook Reels** (multi-Page tokens + direct upload), **X Video**, **LinkedIn Video**, and **Pinterest Video**.
- **Scheduler, Campaigns & Analytics (`schedulerService.ts`, `metadataService.ts`, `analyticsService.ts`):** Smart Scheduler peak-time engine, persistent retry queue with exponential backoff, AI metadata variations in 5 tones × 6 languages, and live post-publication KPIs.

---

[← Editor Quick Guide](./editor-guide.md) · [Next: MCP Technical Reference →](./mcp-and-remote.md)
