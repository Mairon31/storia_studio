# Editor Quick Guide & Workflows

This guide covers the unified workspace, project covers, and core editing tools inside **Storia Studio** — whether you are creating manually or refining videos assembled live by your AI assistant via MCP.

---

## 1. Unified Workspace & Distraction-Free Editor

Storia Studio separates workspace management from full-screen video editing:

- **Workspace Shell Sidebar** — clean minimalist rail giving instant 1-click access to **Projects**, **Styles**, **Editor**, **Assets**, **AI & MCP**, **Publisher**, **Calendar**, **Analytics**, and **Accounts**.
- **Dedicated Styles Overview** — browse all **107 visual art & AI direction skills** directly from the main workspace (**Flagship Storia (9)** with custom `1280×720` SVG covers and **Opuscar Film Library (98)** with search and 15-category filtering) instead of cluttering the Editor sidebar. Create a new project or inspect a style's complete art-direction brief before entering the Editor.
- **Distraction-Free Full-Screen Editor** — whenever you open a project in the **Editor**, the Workspace sidebar **automatically hides**, giving 100% of your display to the 60 FPS WebGL2 viewport, inspector, and multi-track timeline (click **Projects** in the top bar anytime to return).
- **Automatic Project Cover Previews** — every project card displays a real visual preview captured automatically from the WebGL2 viewport when you work in the Editor (or rendered on demand via **Thumbnail / Cover**).
- **100% Multi-Language UI** — switch seamlessly between **English**, **Español**, **Português**, and **Français** from the top bar without losing unsaved work.

![Unified Projects Home Dashboard with automatic WebGL2 cover previews](./assets/screenshots/home-dashboard.png)
*Unified Workspace Shell: quick access to **Projects**, **Assets**, **AI & MCP**, **Publisher**, **Calendar**, **Analytics**, and **Accounts**, with auto-captured WebGL2 cover thumbnails.*

![Distraction-free full-screen WebGL2 Editor workspace](./assets/screenshots/editor-workspace.png)
*Full-screen distraction-free Editor: left tool sidebar, 60 FPS WebGL2 preview viewport, right **Inspector** parameters (transform, timing, easing, typography), and multi-track timeline with audio waveforms.*

---

## 2. Editor Left Sidebar Panels

| Sidebar Tab | What You Can Do |
|---|---|
| **Scenes** | Create, reorder, duplicate, and adjust duration, mood, transitions, and camera framing per scene. |
| **Assets** | Import your own project files (`SVG`, `PNG`, `JPG`, `WebP`, `GIF`, `MP4`/`WebM` video B-roll, audio, and `.ttf`/`.otf`/`.woff`/`.woff2` fonts), enable Pixel-Art (`nearest`) scaling, and open the **Live SVG Code Editor**. For reusable cross-project fonts, use **Settings › Fonts**. |
| **Stock & Wiki** | Search & insert **real photos, HD MP4 stock B-roll videos, portraits of real historical/public figures, Fandom wiki characters, and SFW image boards**: **Pexels** (free API key), **Pixabay** (free API key), **Wikipedia** (`ES`/`EN`/`PT`/`FR`), **Wikimedia Commons Photos**, **Fandom Wikis** (`*.fandom.com`), **Safebooru (SFW)**, and **Wallhaven (SFW)** — insert as **Polaroid/PiP card**, **Sprite**, **Background**, or **Video B-roll** with automatic `credits.txt` attribution. |
| **Vectors** | Search and import millions of free assets (`Openverse`, `Iconify`, `Game & Pixel Art Sprites`, `OpenMoji`, `Wikimedia Commons`, and bundled SVG backgrounds). |
| **Audio** | Import your own **Audio, SFX, and Music** (via native OS picker or drag-and-drop) and browse free libraries or **My Audio / Local**. |
| **TTS Voice** | Synthesize narration from text or directly from subtitles (grouped or per-cue synced) using **12 TTS providers** (**Windows SAPI**, **macOS Say**, **Edge-TTS Neural $0**, **Hugging Face TTS Hub `BETA`** — showing installed models only, **Google Gemini TTS** with style direction, **Google Cloud Chirp 3 HD**, **Piper ONNX**, **Kokoro-82M**, **ElevenLabs**, **VoiceStudio**, **OpenAI**, **Custom HTTP API**). See **[TTS Suite & Model Hub](./tts-and-model-hub.md)**. |
| **Transit.** | Apply **48** CapCut & 3D transitions (including `depth_zoom_3d`, `card_flip_3d`, `cube_rotate_3d`, `dof_blur_cross`, `anamorphic_flare_wipe`, `parallax_wipe_25d`, `ink_brush_wipe`, `portal_vortex`) with synchronized procedural sound effects. |
| **Effects** | Add **66** timed timeline effects including real 3D camera moves (`camera_orbit_3d`, `crane_reveal`, `dolly_push_3d`, `rack_focus_dof`, `parallax_sway_25d`, `cinematic_tracking`), GPU shaders (`tilt_shift_dof`, `anamorphic_bloom`, `spiderverse_halftone`, `filmic_teal_orange`), and volumetric overlays (`volumetric_fog`, `floating_embers_3d`). |
| **Cast** | Build articulated 2D characters with role wardrobes, hairstyles, hats, glasses, poses, auto-blink/breathing, IK, perspective 3D cast floor shadows, and GPU silhouette rim-lighting. |
| **Subs** | Edit subtitles, import `.srt`/`.vtt`, transcribe offline with **Whisper**, and pick from 39 CapCut/Reels & Explainer presets (including **Kurzgesagt Explainer**, **Editorial Selection Box**, and **Sci-Tech Acid Lime**). |
| **Look** | Toggle WebGL2 GPU shaders (`PSX 1998`, `Pixel Art`, `Cinematic`, `Noir`, Tilt-Shift DoF, ACES Filmic, anamorphic bloom, halation, film grain, vignette) and roll back snapshots from edit receipts. |

> **Where did Styles move?** The **Styles** gallery moved out of the Editor left sidebar into its own **Styles Overview** section in the main Workspace rail (`StylesOverviewView`), featuring **9 Flagship Storia styles** and **98 Lemo-Opuscar film styles** across 15 categories.

![Visual Art Styles Overview gallery with Flagship Storia and Lemo-Opuscar film styles](./assets/screenshots/styles-customization.png)
*Explore **9 Flagship Storia art styles** and **98 Lemo-Opuscar film styles** from the dedicated **Styles** section in the main Workspace rail.*

![Character Cast panel and Inspector rig parameters](./assets/screenshots/editor-inspector-cast.png)
*The **Cast** panel paired with the right **Inspector** lets you customize character rigs, poses, facial expressions, role outfits, normalized transform coordinates (`X`/`Y`/`Scale`/`Rotation`), parallax depth, and keyframes.*

![Subtitles panel with 39 CapCut and Reels karaoke presets](./assets/screenshots/editor-subtitles.png)
*The **Subs** panel offers 39 word-level karaoke and explainer presets, `.srt`/`.vtt` import, TikTok pacing re-chunking, and direct Subtitle-to-TTS voice generation.*

---

## 3. Global Offline Fonts Manager (**Settings › Fonts**)

Open **Settings › Fonts** (or click **`+ Fonts`** right above any font picker inside the **Inspector** or **Subtitles** panel, or open it from the Command Palette `Ctrl + K`):

- **My Fonts (Local Import):** drag and drop or browse single or multi-weight font files (`.ttf`, `.otf`, `.woff2`, `.woff`, up to `15 MB` each; native picker supported on Web and Tauri Desktop). Family name, weight (`100`–`900`), and italic style are auto-detected from filenames, with optional family override and category selector. Rename families, edit categories, preview individual weights, or delete either a single weight or the entire family.
- **Browse Free Libraries (No API Key):** search and live-preview **2,290+ free fonts** across three sources with real-time specimen text and a font-size slider:
  - **Google Fonts** (~1,995 fonts via Fontsource API, with Google Fonts CSS2 fallback)
  - **Fontshare** (100 free Indian Type Foundry commercial-grade fonts such as *Satoshi*, *Clash Display*, *Cabinet Grotesk*, *General Sans*, and *Switzer*)
  - **Fontsource Open Source** (~198 OFL/MIT community fonts such as *0xProto*, *Cascadia Code*, *Monaspace Neon*, *Commit Mono*, and *Victor Mono*)
- **100% Offline Parity:** selected weights (default Regular + Bold, up to 6 weights) are downloaded locally to `<modelsDir>/fonts/` with a `manifest.json` index (plus a 12-hour cached catalog and curated offline fallback when disconnected). Every imported or downloaded font appears immediately in `VisualFontPicker` (**Installed** filter tab, `LOCAL` / `OFFLINE` badges) and **Brand Kits**, and loads identically inside both the live WebGL2 Viewport and headless Chromium FFmpeg export.

---

## 4. Importing Your Own Audio, SFX & Music

Open the **Audio** tab in the left sidebar:

1. Pick the destination track role: **SFX**, **Music**, **Voice**, or **Ambience**.
2. Click **Choose files or drag here** or drop one or more audio files directly onto the card.
3. Supported formats: `MP3`, `WAV`, `M4A`, `AAC`, `AIFF`, `CAF`, `OGG`, `OPUS`, `FLAC`, and `WebM`.
4. Storia Studio probes the **exact duration**, creates the matching track automatically if needed, and inserts clips at the current playhead.
5. Keep **Save to My Audio** checked to store a reusable copy in `<modelsDir>/user-audio/` accessible across all projects.

> **macOS compatibility:** formats WebKit/Safari cannot decode natively (`.ogg`, `.opus`, `.aiff`, `.caf`) are automatically transcoded to `48 kHz stereo WAV` on import.

![Audio, SFX, and Music library panel with drag-and-drop user import](./assets/screenshots/editor-audio-library.png)
*Import personal audio files (`SFX`, `Music`, `Voice`, `Ambience`) with **Save to My Audios**, or search CC0/CC-BY sounds directly from **Openverse** and **Wikimedia Commons**.*

![Settings — Free media and vector libraries configuration](./assets/screenshots/settings-libraries.png)
*Toggle built-in zero-API-key libraries (**Openverse**, **Iconify Vector Hub**, **Wallhaven**, **Safebooru**, **Wikimedia**) and configure optional keys in **Settings › Libraries**.*

---

## 5. Timeline, Video B-Roll & Audio Mixing

- **Screen-Space Centered Titles & HUD Pinning:** text layers default to `parallaxDepth = 0` so centered headlines and overlays stay locked to the viewport during camera pan/zoom (with screen-space drag/snap inside the Viewport and a one-click HUD pin fix in the **Inspector** for legacy layers that still carry non-zero parallax).

- **Magnetic Snap:** aligns clips, scenes, layers, markers, and subtitles to exact frames.
- **MP4 / WebM Video B-Roll & Chroma Key:** add video layers with real-time WebGL2 green/blue-screen chroma key removal.
- **Auto Jump-Cut & Beat Grid:** remove dead silences automatically with FFmpeg `silencedetect` and detect BPM beat markers for rhythmic scene cuts.
- **Graph Curve Editor:** adjust easing/spring velocity curves directly on the timeline.
- **Auto-Ducking & 1-Click DSP:** automatically ducks music under voice and runs denoise, voice enhance, or `-16 LUFS` normalization.
- **Brand Kits & Portable `.storia` Packages:** save channel identities (palette, fonts, style, subtitle preset) and export/import self-contained `.storia` archives.

![Brand Kits modal for saving reusable channel palettes, fonts, and styles](./assets/screenshots/brand-kits-modal.png)
*Save and apply channel visual identities (background/primary/accent colors, animation style, headline fonts, subtitle preset, format, and optional watermark) in one click via **Brand Kits**.*

![Settings — WebGL2 and PixiJS Rendering Engine parameters](./assets/screenshots/settings-render.png)
*Fine-tune live preview quality, default sub-frame motion blur samples, shutter angle (`180°`), GPU texture cache limit, antialiasing, and Pixel Snap in **Settings › Rendering**.*

![Settings — Interface and Language customization parameters](./assets/screenshots/settings-interface.png)
*Customize UI language (`English`, `Español`, `Português`, `Français`), visual theme (Dark/Light), density, shortcut preset, timeline waveforms, and Reels/TikTok/YouTube safe zones in **Settings › Interface & Language**.*

---

## 6. Essential Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Space` | Play / Pause 60 FPS preview |
| `Ctrl + K` / `Cmd + K` | Open Command Palette |
| `←` / `→` | Step 1 exact frame backward / forward |
| `Shift + ←` / `→` | Jump 5 frames |
| `Ctrl + Z` / `Ctrl + Shift + Z` | Atomic Undo / Redo |
| `Ctrl + S` | Save project immediately to disk |
| `Ctrl + E` | Open MP4 Export modal |
| `Ctrl + Scroll` | Zoom viewport preview in / out |

---

## 7. 1:1 MP4 Export, Covers & Auto Publishing

1. Press `Ctrl + E` or click **Export MP4** in the top bar.
2. Choose resolution (`720p`, `1080p`, `2K`, or `4K`), FPS (`24`, `30`, `60`), and quality.
3. Leave Encoder on **Auto** to use **NVIDIA NVENC**, **macOS VideoToolbox**, **Linux VAAPI/QSV**, or **CPU (`libx264`)** automatically.
4. Optionally enable sub-frame *Motion Blur* and `.srt` export, or generate `16:9` / `9:16` / `1:1` covers from **Thumbnail / Cover** in the top bar.
5. Finished MP4 files are saved in `<projectsDir>/<project>/exports/` with 2-pass **`-16 LUFS` (EBU R128)** audio mastering.
6. Ready to distribute? Switch to **Publisher** to auto-generate AI titles/captions/hashtags and publish directly to **YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn, and Pinterest** — see the **[Auto Publisher Guide](./auto-publisher.md)**.

![Export Video FFmpeg 1:1 modal with NVENC GPU detection and -16 LUFS mastering](./assets/screenshots/export-modal.png)
*The **Export Video (`FFmpeg 1:1`)** dialog exposes aspect ratio, resolution, FPS, CRF quality profile, hardware GPU/CPU encoder (`h264_nvenc` / auto fallback), parallel workers, sub-frame motion blur, shutter angle, range trimming, subtitle burning, `.srt` export, and `-16 LUFS` loudness mastering.*

---

[← Getting Started](./getting-started.md) · [Next: TTS Suite & Model Hub →](./tts-and-model-hub.md)
