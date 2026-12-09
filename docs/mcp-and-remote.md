# MCP Technical Reference & Remote Access

Storia Studio natively implements the **Model Context Protocol (MCP)** (`2025-11-25`) so AI clients (**Claude Code**, **Claude Web/Desktop**, **ChatGPT**, **Codex CLI**, **OpenCode**, **Google Antigravity**, **Gemini**, **Cursor**) can inspect rendered frames, edit scenes, manage Brand Kits, sync subtitles, import assets, trigger MP4 exports, and automate **social media publishing & scheduling** live.

---

## 1. Local Mode (`stdio`)

1. Build the workspace (`pnpm build`).
2. Use `scripts/mcp-config.example.json` pointing to `apps/mcp/dist/index.js`:

```json
{
  "mcpServers": {
    "storia-studio": {
      "command": "node",
      "args": ["/path/to/storia_studio/apps/mcp/dist/index.js"],
      "env": {
        "STORIA_SERVER_HOST": "127.0.0.1",
        "STORIA_SERVER_PORT": "4310"
      }
    }
  }
}
```

---

## 2. Remote Mode (`Streamable HTTP` at `/mcp`, OAuth 2.1 & CIMD)

Open **Settings › Remote (Tunnel)** or **Settings › MCP for AIs**:

- **Integrated HTTPS Tunnels:** supports **Cloudflare Tunnel** (recommended for web AI connectors and social video staging) and **ngrok**, with 1-click binary installation.
- **Standards Compliance:**
  - **RFC 9728** Protected Resource Metadata (`/.well-known/oauth-protected-resource` and `/.well-known/oauth-protected-resource/mcp`).
  - **RFC 8414 & OIDC** Authorization Server Metadata with `client_id_metadata_document_supported: true`.
  - **OAuth 2.1 + PKCE (`S256`)** with Dynamic Client Registration (RFC 7591), RFC 8252 §7.3 ephemeral loopback port matching (Claude Code, Codex, OpenCode), and **CIMD** (Google Antigravity).
  - **1-Click Mobile Link:** issues a signed `HttpOnly; SameSite=Lax; Secure` cookie for phone/tablet editing; rotating the link immediately revokes all active mobile sessions.

![Settings — Local Network and Streamable HTTP /mcp configuration](./assets/screenshots/settings-network.png)
*Local vs. LAN bind mode, port configuration, Streamable HTTP `/mcp` toggle, OAuth 2.1 + PKCE status, and masked Bearer token management in **Settings › Local Network (LAN)**.*

---

## 3. Cloudflare Persistent Tunnel (Named Token) & `502` Prevention

If you want a permanent custom domain (for example, `https://studio.yourdomain.com`) for **MCP**, **mobile access**, **OAuth 2.0 Redirect URIs**, and **Instagram / Buffer / Metricool video staging**:

1. Open [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/) → **Networks → Tunnels → Create a tunnel → Cloudflared**.
2. Copy the **Tunnel Token** (`eyJhIjoi...`).
3. In **Public Hostname**, configure your domain route with the **exact Service URL shown inside Storia Studio**:
   - **Service Type:** `HTTP` *(never `HTTPS` — Cloudflare terminates TLS automatically!)*
   - **URL:** `127.0.0.1:4310` *(Storia Studio's local server, NOT Vite's `localhost:5173`!)*
4. In Storia Studio → **Settings → Remote (Tunnel) → Cloudflare Tunnel**:
   - Select **Persistent URL (Zero Trust Named Tunnel Token)**.
   - Paste your **Tunnel Token** and your **Persistent Hostname** (e.g., `studio.yourdomain.com`).
   - Click **Start tunnel now**.

::: warning Avoiding `502 Bad Gateway` Errors
Pointing the Cloudflare Public Hostname route to `https://localhost:5173` or `https://127.0.0.1:4310` causes **HTTP 502 Bad Gateway**, because Storia Studio serves plain local HTTP on `127.0.0.1:4310`. Storia Studio continuously inspects `cloudflared` ingress logs and shows a live diagnostic banner with the exact **Service URL** (`http://127.0.0.1:4310`) if your Cloudflare Dashboard route mismatches.
:::

![Settings — Cloudflare Persistent Tunnel and exact HTTP Service URL box](./assets/screenshots/settings-remote-tunnel.png)
*The **Remote Connection** panel displays your active `cloudflared` installation, Persistent Zero Trust Named Token mode, IPv6 `[::1]` loopback bridge status, and the exact copyable HTTP **Service URL** to paste into Cloudflare Zero Trust Dashboard (default port `4310`).*

### About `ngrok` Tunnel URL Discovery
When using **ngrok**, Storia Studio automatically queries ngrok's live local API (`http://127.0.0.1:4040/api/tunnels`) to match the exact active HTTPS tunnel forwarding to Storia's port so the displayed Studio URL and `/mcp` URL are always accurate. For **ChatGPT Web** and **Claude Web**, prefer **Cloudflare Tunnel**, because free `*.ngrok-free.*` domains serve an HTML interstitial warning page that blocks OAuth 2.1 metadata discovery.

---

## 4. Auto Publisher MCP Tools (9 Dedicated Tools)

In addition to timeline, casting, asset, subtitle, audio, and export tools, Storia Studio exposes **9 Auto Publisher MCP tools** so AI agents can manage end-to-end social distribution:

| MCP Tool | Purpose |
|---|---|
| `publish_video` | Export (if needed), generate metadata, and publish immediately across one or more connected accounts. |
| `schedule_video` | Schedule a video on the Content Calendar at a specific ISO-8601 timestamp or at the AI Smart Scheduler's peak engagement slot. |
| `cancel_publication` | Cancel a pending, scheduled, or retrying job before publication. |
| `connect_platform` | Initiate a safe browser-approved OAuth 2.0 connection flow (or local Sandbox test account). |
| `disconnect_platform` | Remove a connected account and wipe its encrypted credentials *(local desktop host only)*. |
| `generate_metadata` | Generate platform-tailored titles, captions, descriptions, hashtags, keywords, and CTAs (5 tones, 6 languages). |
| `get_analytics` | Fetch post-publication KPIs (views, watch time, retention, CTR, engagement, followers, top videos). |
| `get_queue` | Inspect persistent queue jobs by state plus connected account status. |
| `create_campaign` | Build a multi-day automated campaign (e.g., 20 videos over 30 days) using any growth preset. |

See the complete **[Auto Publisher Guide](./auto-publisher.md)** and **[Social Accounts Connection Guide](./social-accounts-guide.md)** for full details.

![AI Automation and MCP Control Center](./assets/screenshots/ai-mcp-workspace.png)
*Built-in **AI & MCP Control Center** showing auto-approve and tool profile parameters, harness config generator, and all 9 Auto Publisher MCP tools.*

---

## 5. TTS Suite & Hugging Face Model Hub MCP Tools

Storia Studio exposes **7 dedicated TTS & Model Hub MCP tools** (`90` tools total across the server) supporting all **12 TTS providers**:

| MCP Tool | Purpose |
|---|---|
| `list_tts_providers` | List all 12 TTS providers (`windows_sapi`, `macos_say`, `edge_tts`, `huggingface`, `gemini_tts`, `google_cloud_tts`, `elevenlabs`, `voicestudio`, `piper`, `kokoro`, `openai`, `custom_api`) with readiness status. |
| `list_tts_voices` | List available voices for a provider (for `huggingface`, returns only locally installed models/voices). |
| `inspect_tts_hub` | Inspect hardware/VRAM/RAM/disk diagnostics, Python/PyTorch/CUDA readiness, redacted Hugging Face auth status, locally installed models, curated hardware-scored catalog, and Python runtime presets. |
| `search_huggingface_tts` | Search Hugging Face `text-to-speech` models filtered by query, language, sort order, and hardware compatibility (`onlyCompatible`). |
| `inspect_huggingface_tts_model` | Inspect repository weight files, sizes, license, runtime, and hardware compatibility score for any `author/model` repo. |
| `generate_tts_voice` | Synthesize narration into a `48 kHz` WAV asset and insert onto the timeline (supports `pitch`, `modelId`, `stylePrompt`, and optional Whisper subtitles). |
| `generate_tts_from_subtitles` | Synthesize narration directly from existing project subtitles (`grouped` or `individual` per-cue synced mode). |

---

## 6. Visual Art Direction Skills & Visual Audit Rules

MCP agents have access to all **107 built-in visual art skills** (9 native Flagship Storia styles + 98 Lemo-Opuscar film styles across 15 categories, CC BY-NC 4.0 docs):

- **`list_animation_styles({ collection, category, query, compact })`** — filter by `collection` (`"all"`, `"storia"`, or `"opuscar"`), category, or search string. `compact` defaults to `true` for `"all"` / `"opuscar"` to stay token-efficient.
- **`get_style_direction_guide({ styleId, filename })`** — returns the full `SKILL.md` / verbatim `STYLE.md` (with a Storia Studio Native Execution Adapter) or global Lemo-Opuscar guides (`opuscar-director.md`, `opuscar-technique.md`, `opuscar-credits.md`). Agents should read the guide before authoring scenes and prefer original integrated SVGs via `create_svg_asset` with optional casting (`cast: []`).
- **Automated Visual Audit Checks (`audit.ts`):** flags `text_shifted_by_camera_parallax` (centered/HUD text shifted by non-zero camera parallax), `repetitive_procedural_prop` (over-recycling generic props across unrelated scenes), `solo_host_monotony` (repeating a standing host where diagrams/cutaways fit better), and `flat_framing_variety` (lack of camera framing variation).
- **Fonts Listing:** `GET /api/fonts` (also consumed by the MCP client) includes both bundled OFL fonts and globally imported/downloaded offline fonts from **Settings › Fonts**.

---

## 7. Zero-Trust Security Boundaries

- **Encrypted Secret Vault (`AES-256-GCM`):** TTS API keys, tunnel tokens, Publer/Buffer/Metricool API keys, and social OAuth2 tokens are encrypted on disk with a machine-local 256-bit key (`~/.storia-studio/.vault.key`). Never exposed in plaintext over REST.
- **Strict Local-Admin Isolation:** credential, bridge, social OAuth, tunnel, library, onboarding, language, and updater mutations require direct `127.0.0.1` loopback requests with no proxy or MCP headers (`403 Forbidden` otherwise).
- **HTTP `/mcp` Disk Restriction:** arbitrary host filesystem read/write tools are disabled over remote HTTP `/mcp`.
- **Anti-SSRF & Anti-XSS:** external library downloads validate HTTPS + DNS on every redirect hop; free font library downloads are restricted to an explicit HTTPS CDN allowlist with manual per-hop redirect checks and binary magic-byte validation; uploaded SVGs are sanitized and served with sandboxed CSP headers.

See the full **[Security Policy](./security.md)** and **[Help Center & Troubleshooting](./troubleshooting.md)**.

---

[← Architecture](./architecture.md) · [Next: Releases & Updates →](./releases-and-updates.md)
