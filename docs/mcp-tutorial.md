# Step-by-Step Tutorial: Create a Full Video with AI via MCP

With **Storia Studio MCP**, you can give a script and creative direction to your favorite AI agent (**Gemini Web**, **ChatGPT Web**, **Claude Web / Desktop**, **Claude Code CLI**, **OpenAI Codex CLI**, **OpenCode**, **Google Antigravity**, or **Cursor**) and watch it **assemble the entire video live inside your editor**: scenes, articulated characters, camera framing, TTS voiceover, synchronized subtitles, ducked background music, sound effects, frame-by-frame visual auditing, and final MP4 export.

---

## Real Test Output

This vertical short (`9:16`, 1m 22s) was assembled with the **Storia Studio** workflow from a narrative script:

<ShortsDemoCard
  video-id="z7JmIlhiaOs"
  title="The time machine that won't let you return"
  subtitle="Real test assembled in Storia Studio — 9:16 animated storytelling with dynamic subtitles, visual pacing, music, and SFX."
/>

---

## Step 1 — Prepare Storia Studio on Your Machine

1. Launch **Storia Studio Desktop** (or run `pnpm dev` from source).
2. Open **Settings › Local Network (LAN)** and confirm:
   - **Enable remote `/mcp` endpoint (Streamable HTTP)** is enabled.
   - **Require Bearer Token for remote MCP connections** is enabled (recommended).
3. Copy or keep handy your **MCP Security Token** (`storia_mcp_...`) from the same screen.

![Settings — Local Network LAN and MCP Bearer token configuration](./assets/screenshots/settings-network.png)
*Enable **Streamable HTTP (`/mcp`)**, toggle Bearer token enforcement, inspect active local/LAN addresses, and copy or rotate your masked **MCP Security Token** in **Settings › Local Network (LAN)**.*

![AI Automation and MCP Control Center config generator](./assets/screenshots/ai-mcp-workspace.png)
*Use **AI & MCP** (or **Settings › MCP for AIs**) to pick your AI client, switch between Optimized (`37` tools) and Full profiles, and copy ready-to-paste JSON/TOML snippets or the full setup prompt.*

---

## Step 2 — Connect Your AI Agent (Choose WITHOUT or WITH Tunnel)

| Scenario | Recommended Option | Best For |
|---|---|---|
| **Your AI runs on the same PC as Storia Studio** | **Option A — No Tunnel (Local)** | Claude Code CLI, Claude Desktop, Codex CLI, OpenCode, Google Antigravity, Cursor / VS Code |
| **Your AI is on the web or another device** | **Option B — HTTPS Tunnel (Remote)** | Gemini Web, ChatGPT Web, Claude Web, or remote CLI |

### Option A — No Tunnel (Local Machine)

#### A1. Local HTTP (`http://localhost:4310/mcp`) — Fastest setup

::: code-group

```bash [Claude Code CLI]
claude mcp add --transport http storia-studio "http://localhost:4310/mcp" \
  --header "Authorization: Bearer YOUR_MCP_TOKEN"
```

```toml [Codex CLI (~/.codex/config.toml)]
[mcp_servers.storia_studio]
url = "http://localhost:4310/mcp"

[mcp_servers.storia_studio.http_headers]
Authorization = "Bearer YOUR_MCP_TOKEN"
```

```json [OpenCode (opencode.json)]
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "storia_studio": {
      "type": "remote",
      "url": "http://localhost:4310/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_MCP_TOKEN"
      },
      "enabled": true
    }
  }
}
```

```json [Antigravity (~/.gemini/antigravity/mcp_config.json)]
{
  "mcpServers": {
    "storia_studio": {
      "serverUrl": "http://localhost:4310/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_MCP_TOKEN"
      }
    }
  }
}
```

:::

#### A2. Local `stdio`
Copy the exact ready-to-paste config from **Settings › MCP for AIs › Mode: Local stdio**:

```json
{
  "mcpServers": {
    "storia_studio": {
      "command": "node",
      "args": ["/path/to/storia_studio/apps/mcp/dist/index.js"],
      "env": {
        "STORIA_SERVER_URL": "http://localhost:4310"
      }
    }
  }
}
```

### Option B — With HTTPS Tunnel (Gemini Web, ChatGPT Web, Claude Web, or Remote CLI)

1. Open **Settings › Remote (Tunnel)** in Storia Studio.
2. Select **Cloudflare Tunnel (Recommended for AI)**:
   - Click **Install cloudflared** if not installed yet.
   - Choose **Free Quick Tunnel** (`https://xxxx.trycloudflare.com`) or **Persistent URL (Zero Trust Named Tunnel Token)**.
3. Click **Start tunnel now** and copy the **AI MCP URL** (`https://<your-tunnel>/mcp`).

![Settings — Remote Connection Cloudflare Tunnel and ngrok panel](./assets/screenshots/settings-remote-tunnel.png)
*Configure **Cloudflare Tunnel** (Quick Tunnel or Persistent Zero Trust Named Token) or **ngrok** in **Settings › Remote (Tunnel)** and copy the exact HTTP **Service URL** (default `http://127.0.0.1:4310`).*

> **Note about free ngrok:** `*.ngrok-free.*` domains inject an HTML warning page that blocks OAuth 2.1 discovery in **ChatGPT Web** and **Claude Web**. Use **Cloudflare Tunnel** for web connectors. For CLI clients over ngrok, Storia automatically includes `--header "ngrok-skip-browser-warning: true"`.

#### Connect by Platform

- **Gemini Web:** add a custom MCP server using `https://<your-tunnel>/mcp`. When the **Storia Studio · OAuth 2.1** screen opens, paste your **MCP Security Token** and click **Authorize access**.
- **ChatGPT Web:** enable *Developer Mode* in **Settings › Apps & Connectors**, add `https://<your-tunnel>/mcp` with **OAuth**, and approve with your MCP token.
- **Claude Web / Desktop:** open **Settings › Connectors › Add custom connector**, paste `https://<your-tunnel>/mcp`, and complete OAuth 2.1 login.
- **Claude Code CLI (remote with automatic OAuth 2.1):**
  ```bash
  claude mcp add --transport http storia-studio "https://<your-tunnel>/mcp"
  ```
- **Codex CLI / OpenCode / Antigravity (remote):** open **Settings › MCP for AIs**, pick your client + **HTTPS Tunnel**, and click **Copy Config**.

---

## Step 3 — Verify the Connection

Send a quick probe before pasting your full script:

```text
Verify the connection to the storia_studio MCP server by calling list_animation_styles, list_tts_providers, inspect_tts_hub, and list_projects.
Tell me how many visual styles, TTS providers, installed Hugging Face models, and projects you can see.
```

---

## Step 4 — Master Prompt with Your Script (Copy & Paste)

```markdown
Produce and assemble a complete video in Storia Studio using the `storia_studio` MCP tools.

## Project Settings
- **Project name:** [e.g. time_machine_paradox]
- **Format & quality:** 9:16 vertical (1080p, 30 FPS) — [change to 16:9 for widescreen]
- **Visual style:** [Pick one Flagship: storia_editorial | a4_cozy | a5_historical | c1_stylized_3d | c2_kurzgesagt | c5_paper_cutout | c6_scitech_infographic | c7_editorial_cutaway | c10_hybrid_2d3d — or any of the 98 Lemo-Opuscar styles e.g. opuscar_blueprint | opuscar_ink_wash]
- **Narration (TTS):** [e.g. edge_tts / huggingface / gemini_tts / google_cloud_tts / windows_sapi / macos_say / piper / kokoro / elevenlabs, English, speed 1.0]
- **Subtitles:** Dynamic word-by-word karaoke preset inside Reels/Shorts safe zones
- **Music & SFX:** Mood-matched background music with auto-ducking under voice + subtle transition and beat SFX

## Full Script
"""
[PASTE YOUR FULL SCRIPT HERE, SPLIT BY BEATS OR PARAGRAPHS]
"""

## Mandatory Direction Rules
1. First call `list_animation_styles` (`collection`: `"storia"` or `"opuscar"`) and `get_style_direction_guide` for the chosen style (plus `opuscar-director.md` & `opuscar-technique.md` for Opuscar films) so every scene follows its full art-direction skill.
2. Call `list_tts_providers` and `list_tts_voices` (or `inspect_tts_hub` if using Hugging Face models) to verify which voices are installed and ready.
3. Query `recommend_style_audio` (or `search_audio_library`) for cohesive BGM and SFX.
4. Break the script into well-paced scenes (2.5s–5s per shot), alternating camera framing (`wide`, `medium`, `closeup`), crafting original integrated SVGs via `create_svg_asset` (casting is strictly optional — omit characters with `cast: []` whenever diagrams, cutaways, or environments serve the beat better), and clean transitions.
5. Generate or insert the voiceover, synchronize subtitles, and apply music auto-ducking.
6. **Mandatory visual QA:**
   - Run `audit_project` and fix any overlap, safe-zone, or audio warnings.
   - Call `capture_frame` on at least 3 key timestamps (opening, midpoint, ending) to inspect real rendered frames and polish layout, text size, or contrast.
7. Let me know when the timeline is ready so I can review it live before exporting (or run `start_export` if requested).
```

---

## Step 5 — Iterate Live in Real Time

Every MCP edit syncs live via WebSocket into Storia Studio (and shows in the **AI Agent HUD** with 1-click undo):

- *"Run `capture_frame` at 14s and check if the character overlaps the subtitles."*
- *"Switch the global project style to `c5_paper_cutout` and lower music volume to -12 dB."*
- *"Looks great — run `start_export` at 1080p 30 FPS."*

---

[← Editor Quick Guide](./editor-guide.md) · [MCP Technical Reference & Tunnels →](./mcp-and-remote.md)
