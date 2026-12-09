<div align="center">

<img src="apps/desktop/src-tauri/icons/icon.png" alt="Storia Studio" width="112" height="112" />

# Storia Studio

**Local-first 2D & Retro video editing, animation, and multi-platform Auto Publishing studio powered by a 60 FPS WebGL2 engine, 107 visual art & AI direction styles (9 Flagship + 98 Lemo-Opuscar), a global offline Fonts Manager, 100% 4-language UI, and live AI control via MCP.**

<p>
  <strong>English</strong> ·
  <a href="docs/i18n/README.es.md">Español</a> ·
  <a href="docs/i18n/README.pt.md">Português</a> ·
  <a href="docs/i18n/README.fr.md">Français</a> ·
  <a href="docs/i18n/README.zh-CN.md">简体中文</a> ·
  <a href="docs/i18n/README.ru.md">Русский</a> ·
  <a href="docs/i18n/README.hi.md">हिन्दी</a>
</p>

<p>
  <img src="docs/assets/badge-version.svg" alt="v0.2.5" />
  <img src="docs/assets/badge-platforms.svg" alt="Windows · macOS · Linux" />
  <img src="docs/assets/badge-engine.svg" alt="WebGL2 · Rust Tauri v2" />
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="docs/assets/badge-discord.svg" alt="Discord Community" />
  </a>
</p>

<p>
  <a href="#download--quick-start">Download</a> ·
  <a href="docs/README.md">Documentation</a> ·
  <a href="docs/auto-publisher.md">Auto Publisher</a> ·
  <a href="docs/social-accounts-guide.md">Social Accounts Guide</a> ·
  <a href="docs/mcp-tutorial.md">AI (MCP) Tutorial</a> ·
  <a href="docs/troubleshooting.md">Help &amp; FAQ</a> ·
  <a href="https://discord.gg/ahJM3hyFWr">Discord</a>
</p>

<br />

<img src="docs/assets/screenshots/editor-workspace.png" alt="Storia Studio — 60 FPS WebGL2 distraction-free editor workspace with articulated 2D rigs, karaoke subtitles, inspector parameters, and multi-track timeline waveforms" width="100%" />

<p><sub><em>Full-screen 60 FPS WebGL2 Editor with articulated 2D rigs, word-level karaoke subtitles, live Inspector parameters, and multi-track audio waveforms.</em></sub></p>

</div>

---

## What is Storia Studio?

**Storia Studio** is a local-first non-linear video editor (NLE) and **social publishing suite** built for narrative, educational, short-form (Shorts/Reels/TikTok), and 2D/retro animation creators. It runs **100% locally** on Windows, macOS, and Linux, keeps your projects and credentials encrypted on your machine (`AES-256-GCM`), supports **100% localized English, Spanish, Portuguese, and French** across Desktop, Web Studio, API, and Docs, publishes directly to **7 social networks** (via **Publer / Buffer / Metricool** or **Native OAuth 2.0**), and lets AI agents direct your timeline and schedule campaigns live through the **Model Context Protocol (MCP)**.

## Visual Tour

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/home-dashboard.png" alt="Unified Projects Dashboard with automatic WebGL2 Project Cover Previews" width="100%" />
      <br /><sub><strong>Unified Projects Dashboard</strong> — Automatic WebGL2 cover previews, <code>9:16</code> / <code>16:9</code> / <code>1:1</code> filters &amp; quick workspace rail.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/styles-customization.png" alt="Visual Art Styles Overview featuring 9 Flagship Storia styles and 98 Lemo-Opuscar film styles" width="100%" />
      <br /><sub><strong>107 Visual Art &amp; Direction Styles</strong> — Dedicated <strong>Styles</strong> workspace overview with <strong>9 Flagship Storia skills</strong> (Storia Editorial 2D, Cartoon &amp; 3D World, Kurzgesagt, 3D Clay, Paper Cutout, Sci-Tech Lab, Editorial Cutaway, Cozy Storytelling, Historical Cartoon) + <strong>98 Lemo-Opuscar film styles</strong>.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/tts-model-hub.png" alt="TTS Model Hub BETA with GPU/RAM/Python hardware diagnostics and Hugging Face compatibility scores" width="100%" />
      <br /><sub><strong>12-Provider TTS &amp; Model Hub (BETA)</strong> — Real-time GPU/VRAM diagnostics, hardware-scored Hugging Face models &amp; 1-click Python runtimes.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/publisher-calendar.png" alt="Auto Publisher Content Calendar and AI Smart Scheduler" width="100%" />
      <br /><sub><strong>Content Calendar &amp; Smart Scheduler</strong> — Drag-and-drop multi-platform scheduling across 7 networks with AI peak-time slots.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/publisher-analytics.png" alt="Cross-platform Performance Analytics Dashboard showing views, retention, CTR, and engagement" width="100%" />
      <br /><sub><strong>Performance Analytics Dashboard</strong> — Track views, watch time, retention, CTR, engagement &amp; export CSV/JSON reports.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/export-modal.png" alt="1:1 FFmpeg Export modal with NVIDIA NVENC GPU acceleration, motion blur, and -16 LUFS mastering" width="100%" />
      <br /><sub><strong>1:1 FFmpeg GPU Export</strong> — Parallel <code>NVENC</code> / <code>VideoToolbox</code> / <code>VAAPI</code> rendering, sub-frame motion blur &amp; <code>-16 LUFS</code> mastering.</sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>See more interface screenshots (Subtitles, TTS Panel, Social Accounts, AI &amp; MCP, Onboarding)</strong></summary>
<br />
<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/editor-subtitles.png" alt="Subtitles and 39 CapCut/Reels karaoke presets panel" width="243" />
      <br /><sub><strong>39 Subtitle &amp; Karaoke Presets</strong> — Word-level highlighting, Whisper sync &amp; SRT/VTT import.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/tts-studio-panel.png" alt="In-Editor TTS Voice Studio with Edge-TTS 315 neural voices" width="243" />
      <br /><sub><strong>In-Editor TTS Studio</strong> — 300+ free Edge-TTS voices, Gemini TTS, Piper, Kokoro &amp; subtitle narration.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/social-accounts.png" alt="Social Account Center with Publer, Buffer, Metricool bridges and Native OAuth 2.0" width="100%" />
      <br /><sub><strong>Social Account Center</strong> — <code>AES-256-GCM</code> vault, Publer / Buffer / Metricool bridges &amp; Native OAuth 2.0.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/assets/screenshots/onboarding-wizard.png" alt="First-run 6-step Onboarding Wizard" width="100%" />
      <br /><sub><strong>6-Step Onboarding Wizard</strong> — Instant hardware check, language, folders, free libraries &amp; TTS setup.</sub>
    </td>
  </tr>
</table>
</details>

## Highlights

| Capability | What's Included |
|---|---|
| **60 FPS WebGL2 Engine & Minimalist Workspace** | Distraction-free full-screen Editor, automatic WebGL2 Project Cover Previews, deterministic preview in `9:16`, `16:9`, `1:1`, and **4K**, magnetic multi-track timeline with Web Audio waveforms, MP4/WebM B-roll + Chroma Key, Graph Curve Editor, Beat Grid, live SVG editor, and atomic Undo/Redo. |
| **Auto Publisher, Calendar, Campaigns & Analytics** | Publish completed projects directly to **YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn & Pinterest** via **Publer API** (direct MP4 upload up to 200 MB, no tunnel), **Buffer GraphQL**, **Metricool**, or **Native Direct OAuth 2.0**. Includes FFmpeg export templates, AI metadata (5 tones × 6 languages), drag-and-drop Calendar, AI Smart Scheduler, multi-day Campaigns, SQLite WAL queue, and Analytics dashboard. |
| **107 Visual Art & AI Direction Styles** | Dedicated **Styles Overview** section in the Workspace shell featuring **9 Flagship Storia styles** with custom SVG covers & deep `SKILL.md` guides (**Storia Editorial 2D**, **Cozy Storytelling**, **Historical Cartoon**, **3D Clay & Toon Studio**, **Kurzgesagt**, **Paper Cutout**, **Sci-Tech Lab**, **Editorial Cutaway**, and **Cartoon & 3D World** adapted from `mromidev/claude-animated-shorts`), plus **98 Lemo-Opuscar film styles** across 15 categories (`lemomo-ai/lemo-opuscar`, verbatim `STYLE.md` docs under CC BY-NC 4.0, covers under CC BY 4.0). |
| **Articulated 2D Rigs & Optional Cast** | Grounded leg & arm IK, specialized style rigs (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d` superellipse bean-head with variable-width plum ink), 24 role wardrobes, 26+ hairstyles, poses, expressions, auto-blink/breathing, modular sprite compositing, and strictly optional casting (`cast: []`) for diagram/environment-driven storytelling. |
| **Global Offline Fonts Manager** | Built-in **Settings › Fonts** hub to drag-and-drop multi-weight local fonts (`.ttf`, `.otf`, `.woff2`, `.woff`) or search, live-preview, and download **2,290+ free fonts** with no API key from **Google Fonts**, **Fontshare** (*Satoshi*, *Clash Display*, etc.), and **Fontsource Open Source** — stored locally in `<modelsDir>/fonts/` with magic-byte validation, anti-SSRF HTTPS allowlist, reactive editor pickers (`VisualFontPicker`, Brand Kits), and 1:1 offline FFmpeg export parity. |
| **Subtitles, Whisper & 12-Provider TTS** | 39 CapCut/Reels subtitle presets with word-level karaoke highlighting, offline **Whisper** transcription, Auto Jump-Cut silence trimming, **12 TTS engines** (**Windows SAPI**, **macOS Say**, **Edge-TTS Neural $0**, **Hugging Face TTS Hub [BETA]**, **Google Gemini TTS**, **Google Cloud Chirp 3 HD**, **Piper ONNX**, **Kokoro-82M**, **ElevenLabs**, **VoiceStudio**, **OpenAI**, **Custom HTTP API**), and hardware-rated local Hugging Face model downloads. |
| **1:1 FFmpeg Export** | Parallel GPU (`NVENC`, **macOS VideoToolbox**, Linux `VAAPI`/`QSV`) or CPU (`libx264`) export, sub-frame motion blur, thumbnail/cover generator, and 2-pass **`-16 LUFS`** EBU R128 loudness mastering. |
| **Built-in Free Libraries & User Audio** | Millions of CC0/CC-BY SVGs, icons, music, and SFX without API keys (**Openverse**, **Iconify**, **Wikimedia Commons**, **Internet Archive**, **OpenMoji**) with automatic `credits.txt`, plus personal audio/SFX/music importer & Community Packs. |
| **Live AI (90 MCP Tools) & Zero-Trust** | Bidirectional `stdio` & Streamable HTTP `/mcp` (including **9 Auto Publisher MCP tools** and **Hugging Face TTS Hub inspection tools**) with **OAuth 2.1 + PKCE + CIMD** (Claude Code, Claude, ChatGPT, Codex, OpenCode, Antigravity, Gemini), Cloudflare Persistent Tunnel `502` diagnostics, Brand Kits, `.storia` packages, `AES-256-GCM` secret vault, and native **Rust (Tauri v2)** desktop shell. |

## Download & Quick Start

### Desktop App (Windows · macOS · Linux)

Download the native installer for your OS from the **Releases** tab of this repository:

- **Stable (`v*`):** recommended for daily production (`.exe`, `.msi`, `.dmg`, `.AppImage`, `.deb`, `.rpm`).
- **Nightly (`nightly`):** automatically built on every `master` commit. Switch between **Stable** and **Nightly** anytime in **Settings › Updates** for 1-click SHA-256 verified internal updates with automatic restart.

On first launch, a guided 6-step **Onboarding Wizard** configures your language, folders, free libraries, voice models, and network preferences.

### From Source

```bash
pnpm install
pnpm build
pnpm dev
```

## Documentation & User Help

Full guides, step-by-step tutorials, and troubleshooting live in [`docs/`](docs/README.md) (available in **English**, **Español**, **Português**, and **Français** on GitHub Pages):

- **[Getting Started & Installation](docs/getting-started.md)** — Prerequisites, Desktop installers, Onboarding wizard, and dev commands.
- **[Editor Quick Guide](docs/editor-guide.md)** — Minimalist workspace, Styles Overview gallery, Global Fonts Manager, screen-space centered titles, importing audio/SFX/music, Brand Kits, shortcuts, and MP4 export.
- **[TTS Suite & Model Hub (BETA)](docs/tts-and-model-hub.md)** — 12 TTS providers (Edge-TTS, Hugging Face TTS Hub, Gemini TTS, Google Cloud Chirp 3 HD, Piper, Kokoro, ElevenLabs, OpenAI), hardware/VRAM compatibility scoring, and 1-click Python runtime management.
- **[Auto Publisher, Calendar, Campaigns & Analytics](docs/auto-publisher.md)** — Complete workflow for automated social publishing, export templates, AI metadata, Content Calendar, Campaigns, Analytics, and 9 MCP tools.
- **[Social Accounts Connection Guide](docs/social-accounts-guide.md)** — Step-by-step tutorials for **Publer**, **Buffer**, **Metricool**, and **Native Direct OAuth 2.0** (YouTube, TikTok, Instagram, Facebook, X, LinkedIn, Pinterest).
- **[Help Center, FAQ & Troubleshooting](docs/troubleshooting.md)** — Solve Cloudflare `502 Bad Gateway` Service URL errors, ngrok URL issues, OAuth `access_denied` / `redirect_uri_mismatch`, FFmpeg/GPU issues, MCP auth, and `.vault.key` backups.
- **[Step-by-Step AI Video Tutorial (MCP)](docs/mcp-tutorial.md)** — Connect Gemini, ChatGPT, Claude Code, Codex, OpenCode, or Antigravity (local or via tunnel) with a ready-to-use master prompt and live test demo.
- **[Architecture & Creative Engine](docs/architecture.md)** — Monorepo layout, 107 visual art & direction styles (9 Flagship + 98 Lemo-Opuscar), Fonts Manager API, character rigs, Auto Publisher SQLite engine, and FFmpeg pipeline.
- **[MCP Technical Reference & Remote Access](docs/mcp-and-remote.md)** — RFC 9728, OAuth 2.1 + PKCE, CIMD, Cloudflare Persistent Tunnels vs ngrok, and Zero-Trust model.
- **[Releases, Channels & Auto-Updates](docs/releases-and-updates.md)** — Stable/Nightly channels, internal SHA-256 updater, and local Rust desktop builds.
- **[Security Policy](SECURITY.md)** — `AES-256-GCM` encryption vault, local-admin isolation, ephemeral media staging, and vulnerability reporting.

## Community & Contributing

Join our official **Discord** community for news, Stable/Nightly releases, feedback, and upcoming integrations in Storia Studio:

<p>
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="docs/assets/badge-discord.svg" alt="Join Storia Studio Discord" />
  </a>
</p>

Want to contribute bug fixes or improvements? Read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## License

Copyright © 2026 Mairon Mayorga. All rights reserved.  
Forking is permitted exclusively for contributing improvements and bug fixes back to the upstream repository. See [LICENSE.md](LICENSE.md) for full license terms.

### Third-Party Style Credits
- **Lemo-Opuscar Film Library (98 styles):** style guides (`STYLE.md`, `DIRECTOR.md`, `TECHNIQUE.md`) from [`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar) are copyright © 2026 SecondFirst Pty Ltd (LemoLab) and licensed under **CC BY-NC 4.0** (non-commercial); cover frames are licensed under **CC BY 4.0** (`living-screencast` excluded). Full attribution in [`apps/server/data/opuscar/CREDITS.md`](apps/server/data/opuscar/CREDITS.md) and [`LICENSE.txt`](apps/server/data/opuscar/LICENSE.txt).
- **Cartoon & 3D World (`c10_hybrid_2d3d`):** style direction and hybrid 2D-character-in-3D-world approach adapted from [`mromidev/claude-animated-shorts`](https://github.com/mromidev/claude-animated-shorts).
