# Storia Studio Documentation

Welcome to the user and technical documentation for **Storia Studio**, the local-first 2D and retro video editor powered by a deterministic 60 FPS WebGL2 engine, **107 visual art & AI direction styles** (9 Flagship Storia + 98 Lemo-Opuscar), a global offline **Fonts Manager** (local upload + Google Fonts, Fontshare & Fontsource), 1:1 FFmpeg export, **Auto Publisher & Content Scheduler** (7 social networks via Publer / Buffer / Metricool or Native OAuth 2.0), and live AI control via **Model Context Protocol (MCP)**.

![Storia Studio distraction-free 60 FPS WebGL2 editor workspace](./assets/screenshots/editor-workspace.png)
*Storia Studio full-screen WebGL2 Editor with articulated characters, karaoke subtitles, live Inspector controls, and audio waveforms.*

## Available Languages

- **English** (default — this folder)
- **[Español](./es/getting-started.md)**
- **[Português](./pt/getting-started.md)**
- **[Français](./fr/getting-started.md)**

## Guides

| Guide | Contents |
|---|---|
| **[Getting Started & Installation](./getting-started.md)** | Desktop installation (Windows, macOS, Linux), 6-step Onboarding wizard, running from source, prerequisites, and environment variables. |
| **[Editor Quick Guide](./editor-guide.md)** | Unified workspace, dedicated Styles Overview gallery, distraction-free full-screen editor, Global Fonts Manager (**Settings › Fonts**), screen-space centered titles, importing audio/SFX/music, Brand Kits, shortcuts, and 1:1 MP4 export. |
| **[TTS Suite & Model Hub (BETA)](./tts-and-model-hub.md)** | All 12 TTS providers (Edge-TTS, Hugging Face TTS Hub, Gemini TTS, Google Cloud Chirp 3 HD, Piper, Kokoro, ElevenLabs, OpenAI), hardware/VRAM compatibility scoring, and 1-click Python runtime management. |
| **[Auto Publisher, Calendar, Campaigns & Analytics](./auto-publisher.md)** | End-to-end publishing suite for YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn & Pinterest, FFmpeg templates, AI metadata, Content Calendar, Campaigns, Analytics, and 9 MCP tools. |
| **[Social Accounts Connection Guide](./social-accounts-guide.md)** | Complete step-by-step tutorials for **Publer API** (direct MP4, no tunnel), **Buffer GraphQL API**, **Metricool API**, and **Native Direct OAuth 2.0** across all 7 developer portals. |
| **[Help Center, FAQ & Troubleshooting](./troubleshooting.md)** | Exact fixes for Cloudflare `502 Bad Gateway` Service URL routes, ngrok URLs, OAuth `access_denied` / `redirect_uri_mismatch`, Instagram/TikTok limits, FFmpeg/GPU exports, covers, MCP, and `.vault.key` backups. |
| **[Step-by-Step AI Tutorial (MCP)](./mcp-tutorial.md)** | Connect Gemini, ChatGPT, Claude Code, Codex, OpenCode, or Antigravity (local or via tunnel) with a master prompt and real video demo. |
| **[Architecture & Creative Engine](./architecture.md)** | Monorepo structure, PixiJS v8 WebGL2 engine, 107 visual art & AI direction styles (9 Flagship + 98 Lemo-Opuscar), Global Fonts Manager API, articulated 2D rigs, subtitles, Auto Publisher SQLite WAL engine, and FFmpeg pipeline. |
| **[MCP Technical Reference & Remote Access](./mcp-and-remote.md)** | `stdio` & Streamable HTTP `/mcp`, 9 Auto Publisher MCP tools, OAuth 2.1 + PKCE (`S256`), CIMD, Cloudflare Persistent Tunnel (`http://127.0.0.1:4310`), ngrok, mobile link, and Zero-Trust model. |
| **[Releases, Channels & Updates](./releases-and-updates.md)** | **Stable** vs **Nightly** packages, internal SHA-256 auto-updater with automatic restart, and local Rust (Tauri v2) builds. |
| **[Security Policy](./security.md)** | `AES-256-GCM` encrypted vault (including bridge & OAuth tokens), strict local-admin isolation, ephemeral media staging, anti-SSRF, SVG sanitization, and responsible disclosure. |

## Community & Support

- **Official Discord:** [discord.gg/ahJM3hyFWr](https://discord.gg/ahJM3hyFWr)
- **Back to overview:** [Main README](../README.md)
