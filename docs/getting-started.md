# Getting Started & Installation

## 1. Desktop Installation (Recommended)

Download the native installer for your operating system from the **Releases** tab of this GitHub repository (**Stable** or **Nightly** channel):

| Operating System | Recommended Package |
|---|---|
| **Windows (`x64`)** | NSIS Installer (`*-setup.exe`) |
| **macOS (`arm64` Apple Silicon / `x64` Intel)** | Disk image (`*.dmg`) |
| **Linux (`x64`)** | `*.AppImage`, Debian/Ubuntu (`*.deb`), or Fedora/RHEL (`*.rpm`) |

### System Prerequisites

- **Node.js `>= 22.0.0`** — Runs the local Storia Studio server engine.
- **FFmpeg on `PATH`** — Required for MP4 export, audio DSP (`denoise` / `-16 LUFS`), Auto Jump-Cut, Beat Grid, and exact duration probing.
- **Playwright Chromium** — Used for 1:1 headless frame export and `capture_frame`.
- **Python `3.10+`** *(optional)* — Only required for offline `faster-whisper` transcription or local neural TTS (`piper` / `kokoro-onnx`).

> **Tip:** On macOS, Storia Studio automatically discovers Homebrew (`/opt/homebrew/bin`, `/usr/local/bin`), `nvm`, `volta`, and `fnm` even when launched from Finder.

## 2. First-Run Onboarding Wizard

On first launch, Storia Studio opens a guided 6-step **Onboarding Wizard**:

1. **Welcome & Diagnostics:** checks CPU, RAM, FFmpeg, hardware GPU encoders (NVENC / VideoToolbox / VAAPI), and Python; lets you choose **language** (`English`, `Español`, `Português`, `Français`), theme (dark/light), and default aspect ratio/resolution/FPS.
2. **Data Folders:** keeps OS-native defaults or lets you pick custom folders for **Projects**, **AI Models / Cache**, and an optional **Custom Assets Folder**.
3. **Free Libraries:** enables zero-API-key public media sources (`Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive`, `Game & Pixel Art Sprites`, `OpenMoji`, and `Storia SVG Backgrounds`).
4. **Voice TTS & Whisper:** chooses your default TTS provider (**Windows SAPI**, **macOS Say**, **Piper**, **Kokoro**, **ElevenLabs**, **OpenAI**), Whisper model size, and 1-click offline voice downloads.
5. **Local Network, Tunnels & MCP:** selects private (`localhost`) or Wi-Fi (`LAN`) mode, installs `cloudflared` or `ngrok`, and configures Zero-Trust `/mcp` security.
6. **Summary:** optionally creates a starter demo project and saves settings to `onboarding.json` and `~/.storia-studio/desktop-bootstrap.json`.

> Re-open the wizard anytime from **Settings › System › Open setup wizard**.

![First-run 6-step Onboarding Wizard in Storia Studio](./assets/screenshots/onboarding-wizard.png)
*Step 1 of the guided 6-step Onboarding Wizard showing automatic CPU/RAM, FFmpeg, GPU encoder (`h264_nvenc`), and Python checks alongside theme, language, and default format selectors.*

![Settings — Interface & Language customization](./assets/screenshots/settings-interface.png)
*Adjust your UI language (`EN`, `ES`, `PT`, `FR`), dark/light theme, interface density, shortcut scheme, safe zones, and waveform display anytime under **Settings › Interface & Language**.*

## 3. Running from Source (Development)

```bash
# 1. Clone the repository
git clone <repository-url>
cd storia_studio

# 2. Install workspace dependencies (Node >= 22 and pnpm 11)
pnpm install

# 3. Build all workspace packages
pnpm build

# 4. Run environment diagnostics (Node, FFmpeg, GPU encoders, Chromium)
pnpm doctor

# 5. (Optional) Seed a demo project
pnpm seed:demo

# 6. Start Studio Web (localhost:5173) and local server (localhost:4310)
pnpm dev
```

![Storia Studio Projects Home Dashboard](./assets/screenshots/home-dashboard.png)
*Once running, open the Projects Dashboard (`http://localhost:5173` in dev mode or `http://127.0.0.1:4310` in production/Desktop) to browse projects with automatic WebGL2 covers or start from a `9:16`, `16:9`, or `1:1` template.*

### Useful Monorepo Commands

```bash
# Typecheck and run full test suite
pnpm typecheck
pnpm test

# Export a project directly from the terminal
pnpm export --project demo_episodum_paradox --resolution 1080p --fps 30 --encoder auto

# Run the MCP server over stdio
pnpm start:mcp
```

## 4. Environment Variables (Optional)

| Variable | Default | Description |
|---|---|---|
| `STORIA_LANG` | `en` | Default server/desktop language (`en`, `es`, `pt`, `fr`). |
| `STORIA_SERVER_HOST` | `127.0.0.1` | Bind interface (`0.0.0.0` for LAN). |
| `STORIA_SERVER_PORT` | `4310` | Local HTTP/WebSocket port. |
| `STORIA_DATA_DIR` | Repo root / OS AppData | Writable root for `projects/` and `models/`. |
| `STORIA_PROJECTS_DIR` | `<dataDir>/projects` | Projects and exported MP4 files. |
| `STORIA_MODELS_DIR` | `<dataDir>/models` | TTS models, library cache, user audio, tunnel binaries, and config. |
| `STORIA_VAULT_KEY_PATH` | `~/.storia-studio/.vault.key` | 256-bit `AES-256-GCM` master key outside the repo. |
| `STORIA_MCP_TOKEN` | *(auto-generated)* | Optional static Bearer token for `/mcp`. |

---

[← Back to Home](./index.md) · [Next: Editor Quick Guide →](./editor-guide.md)
