# Help Center, FAQ & Troubleshooting

Run into an issue with **Cloudflare Tunnel (`502 Bad Gateway`)**, **ngrok URLs**, **OAuth 2.0 social logins**, **Instagram/Buffer/Metricool uploads**, **FFmpeg exports**, **Project Covers**, or **MCP AI connections**? Find the exact cause and step-by-step fix below.

::: tip Quick Diagnostic Command
If you are running from source (or want a full environment check on Node.js, FFmpeg, GPU encoders, and Playwright Chromium), run:
```bash
pnpm doctor
```
:::

---

## 1. Cloudflare Tunnel & ngrok Troubleshooting

### Error: Cloudflare Persistent Tunnel shows `502 Bad Gateway`

**Symptom:** Storia Studio says the Cloudflare tunnel is **Connected**, the tunnel logs show `Registered tunnel connection`, yet opening your custom domain (e.g., `https://sta.miraku.app`) returns **HTTP 502 Bad Gateway**.

**Root Cause:** In the **Cloudflare Zero Trust Dashboard**, the tunnel's **Public Hostname → Service URL** is pointing to the wrong protocol or port — most commonly:
- `https://localhost:5173` *(wrong protocol `https://` AND Vite dev port instead of Storia Server!)*
- `https://127.0.0.1:4310` *(Storia's local server speaks plain local `HTTP`, not `HTTPS` — Cloudflare terminates TLS for you!)*

**Step-by-Step Fix:**
1. Open **Settings → Remote (Tunnel)** in Storia Studio and select **Cloudflare Tunnel → Persistent URL (Zero Trust Token)**.
2. Copy the exact **Service URL** displayed by Storia Studio — by default:
   ```text
   http://127.0.0.1:4310
   ```
   *(If you customized `STORIA_SERVER_PORT`, use that exact port with `http://`.)*
3. Open [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/) → **Networks → Tunnels** → select your tunnel → **Configure → Public Hostname**.
4. Edit your hostname route and set:
   - **Service Type:** `HTTP` *(NOT `HTTPS`!)*
   - **URL:** `127.0.0.1:4310`
5. Click **Save hostname**. Changes propagate in ~5 seconds and Storia Studio's built-in tunnel monitor will clear the route mismatch warning automatically.

::: info Built-In 502 Detection
Storia Studio actively parses Cloudflare's live ingress configuration logs (`Updated to new configuration`) and displays an automatic **Route Warning** inside **Settings → Remote (Tunnel)** whenever your Cloudflare Dashboard Service URL does not match Storia's local HTTP host and port.
:::

![Settings — Cloudflare Tunnel exact HTTP Service URL reference](./assets/screenshots/settings-remote-tunnel.png)
*Copy the exact plain HTTP **Service URL** displayed under **Settings › Remote (Tunnel)** (default `127.0.0.1:4310`) into your Cloudflare Zero Trust Public Hostname route to avoid `502 Bad Gateway` errors.*

---

### Error: ngrok returns an incorrect or stale Tunnel URL

**Symptom:** Starting ngrok shows an outdated URL or fails to match the active HTTPS endpoint.

**Fix:**
1. Storia Studio queries ngrok's live local inspection API (`http://127.0.0.1:4040/api/tunnels`) and matches the exact HTTPS tunnel forwarding to Storia's active port.
2. Make sure no older orphan `ngrok` process is running on port `4040` from another terminal or app.
3. If you own a free static ngrok domain (`your-name.ngrok-free.app`), enter it in **Settings → Remote (Tunnel) → ngrok → Static Domain**.
4. **Using ChatGPT Web or Claude Web?** Prefer **Cloudflare Tunnel** instead of free `*.ngrok-free.*` domains, because ngrok's free tier injects an HTML interstitial warning page that blocks OAuth 2.1 metadata discovery in web AI connectors.

---

### Error: `401 Unauthorized` or `403 Forbidden` when saving API Keys or Tunnel Settings

**Symptom:** Trying to save a Publer/Buffer/Metricool API key, configure an OAuth app, change language settings, or start/stop a tunnel fails with `401` or `403`.

**Cause:** **Zero-Trust Local-Admin Isolation.** Sensitive admin mutations are strictly blocked when accessed through a remote tunnel (`*.trycloudflare.com`, custom Cloudflare domain, or `ngrok`), even if you have a valid Bearer token or mobile session cookie.

**Fix:** Perform credential, OAuth, and tunnel changes directly on the host computer via:
- The **Storia Studio Desktop App**, OR
- `http://127.0.0.1:4310` / `http://localhost:5173` on the local machine.

---

## 2. Social Publishing & OAuth 2.0 Errors

### Error: *"This platform/bridge requires an active public HTTPS tunnel"*

**Applies to:** **Native Instagram Reels**, **Buffer GraphQL API**, and **Metricool API**.

**Cause:** These APIs do not accept raw local file paths; their cloud servers must download the MP4 from a publicly reachable HTTPS URL.

**Two Ways to Fix:**
1. **Option 1 (Fastest — Keep Using Buffer / Metricool / Native IG):** Go to **Settings → Remote (Tunnel)**, start a **Cloudflare Tunnel** (Quick Tunnel or Persistent Token), and click **Retry** on the failed job in **Publisher → Queue**.
2. **Option 2 (Zero Tunnel Needed):** Connect **Publer API** in **Accounts → Publer · Buffer · Metricool**. Publer uploads your MP4 directly via multipart binary upload (`<= 200 MB`) with no tunnel required.

---

### Error: Google / YouTube `Error 403: access_denied`

**Cause:** Your Google Cloud OAuth app is still in *Testing* status and your Gmail address is not listed as an approved tester.

**Fix:**
1. Open [Google Cloud Console](https://console.cloud.google.com/) → **Google Auth Platform → Audience** (or *OAuth consent screen*).
2. Under **Test users**, add the exact Gmail address you are signing in with.
3. Save and click **Connect with OAuth** again in Storia Studio.

---

### Error: YouTube `quotaExceeded` (HTTP 403)

**Cause:** YouTube Data API v3 grants `10,000` units/day to new projects, and each video upload uses `1,600` units (~6 uploads/day).

**Fix:**
- Wait until quota resets at **00:00 Pacific Time (PT)**, OR
- Keep your YouTube account's **Daily Post Limit** set to `6` in **Accounts** so Campaigns spread uploads safely across days, OR
- Submit a free quota increase request in Google Cloud Console → *YouTube Data API v3 → Quotas*.

---

### Error: OAuth `redirect_uri_mismatch`

**Cause:** The Redirect URI sent by Storia Studio does not match byte-for-byte the Redirect URI registered in Google / Meta / TikTok / X / LinkedIn / Pinterest.

**Fix:**
1. Open **Accounts → Native Direct OAuth 2.0** in Storia Studio and click **Copy Redirect URI**.
2. Notice the exact difference between:
   - `http://localhost:5173/api/publisher/oauth/callback` *(Vite dev)*
   - `http://127.0.0.1:4310/api/publisher/oauth/callback` *(Desktop / built server)*
   - `https://<your-domain>/api/publisher/oauth/callback` *(Persistent Cloudflare Tunnel)*
3. Paste that **exact** string (no trailing slash, exact `http` vs `https`, exact port) into your developer portal, save, and retry.

---

### Error: Meta / Instagram *"No linked Instagram Business account found"*

**Cause:** Instagram's official Graph API only supports **Professional (Business or Creator)** Instagram accounts that are **linked to a Facebook Page**, and you must check both the Page and Instagram checkboxes in Meta's login dialog.

**Fix:**
1. In the Instagram mobile app, switch to a **Professional Account** (*Business* or *Creator*).
2. Link it to a **Facebook Page** you own (*Facebook Page → Settings → Linked Accounts → Instagram*).
3. In Storia Studio, click **Connect with OAuth** again and click **Edit previous settings** in the Meta popup to make sure **all Pages and Instagram accounts** are selected.

---

### Error: TikTok `unaudited_client_can_only_post_to_private_accounts`

**Cause:** TikTok restricts unapproved developer apps to posting private (`SELF_ONLY`) videos until TikTok approves your Content Posting API audit.

**Fix:**
- Set post visibility to **Private** while testing your TikTok Developer app, OR
- Use **Publer API** in **Accounts → Publer · Buffer · Metricool** to publish public TikTok videos immediately without waiting for TikTok app review.

---

### Error: Account shows `Expired` or `Expiring soon`

**Fix:**
1. Open **Accounts** and click **Validate / Refresh** on the affected account card.
2. If the refresh token itself was revoked (or a Meta 60-day token expired without re-login), click **Connect with OAuth** (for native) or **Sync Channels** (for Publer / Buffer / Metricool) to refresh the session seamlessly without losing scheduled posts.

---

## 3. Editor, Project Covers & FFmpeg Export Issues

### Project cards show a placeholder instead of a Cover Preview

**Why:** Existing projects created before Cover Previews were added (or created via MCP without opening the Editor) do not have a saved `cover.png` yet.

**Fix:**
- Open the project in the **Editor** — Storia Studio automatically captures a crisp WebGL2 cover frame within seconds.
- Or click **Thumbnail / Cover** in the Editor top bar to generate and customize a `9:16`, `16:9`, or `1:1` cover explicitly.

---

### FFmpeg Export Fails or GPU Encoder Errors (`NVENC` / `VideoToolbox` / `VAAPI`)

**Fix:**
1. Confirm FFmpeg is installed and on your `PATH`: run `ffmpeg -version` in a terminal.
2. In **Export MP4 (`Ctrl + E`)**, set **Encoder** to **Auto** (or explicitly **CPU `libx264`** if your GPU driver is outdated or you are inside a virtual machine).
3. If Playwright Chromium is missing for 1:1 headless export, run:
   ```bash
   npx playwright install chromium
   ```

![Export Video FFmpeg modal encoder and quality settings](./assets/screenshots/export-modal.png)
*Verify detected hardware encoder status (`Auto (h264_nvenc)` or switch to CPU `libx264`), parallel workers, and `-16 LUFS` mastering inside **Export Video (`Ctrl + E`)**.*

---

### Imported Audio Won't Play on macOS (`.ogg`, `.opus`, `.aiff`, `.caf`)

Storia Studio automatically detects WebKit-incompatible audio formats and transcodes them to `48 kHz stereo WAV` on import using FFmpeg. If an older file fails to play, confirm `ffmpeg` is installed (`brew install ffmpeg`) and re-import the clip in the **Audio** tab.

---

## 4. AI & MCP Connection Issues

### AI Client Shows `401 Unauthorized` on `/mcp`

**Fix:**
1. Open **Settings → Local Network (LAN)** and copy the current **MCP Security Token** (`storia_mcp_...`).
2. Verify your client header uses the exact format:
   ```text
   Authorization: Bearer storia_mcp_...
   ```
3. If you regenerated the token, update your AI client config (`claude mcp`, `opencode.json`, `mcp_config.json`, or `~/.codex/config.toml`) and restart the client.

![Settings — Local Network LAN and MCP Bearer token copy/rotate controls](./assets/screenshots/settings-network.png)
*Check **Enable remote endpoint `/mcp`**, toggle Bearer auth, and copy or rotate your `storia_mcp_...` token under **Settings › Local Network (LAN)**.*

---

### Web AI Connector (ChatGPT / Claude Web / Gemini) Cannot Reach `/mcp`

**Checklist:**
1. **Enable remote `/mcp` endpoint (Streamable HTTP)** is turned **ON** in **Settings → Local Network (LAN)**.
2. **Cloudflare Tunnel** is **Running** (avoid free `*.ngrok-free.*` domains for web connectors).
3. If using a **Persistent Cloudflare Tunnel**, confirm the Cloudflare Dashboard Service URL is `http://127.0.0.1:4310` (see Section 1 above).
4. Paste the full URL ending in **`/mcp`** (e.g., `https://sta.miraku.app/mcp`).

---

## 5. TTS Suite & Hugging Face Model Hub (BETA) Issues

### Repository marked *Incompatible* (`.gguf` or missing root `config.json`)

**Cause:** Repositories built for external C++ runtimes (such as `audio.cpp` or `tts.cpp` `.gguf` bundles) or raw weight collections without a root Transformers `config.json` cannot be executed directly by Storia Studio's local Python engine.

**Fix:** Install models from **Settings › TTS Model Hub › Recommended** (such as `hexgrad/Kokoro-82M`, `facebook/mms-tts-spa`, `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice`, or `ResembleAI/chatterbox`) or use **Fast ONNX** (`Piper` / `Kokoro-82M`).

---

### Neural model shows *Tight* (`Ajustado`) on an NVIDIA GPU

**Cause:** Python has CPU-only `torch` installed (`torch ...+cpu`) instead of a CUDA-enabled PyTorch wheel, so GPU models fall back to CPU synthesis.

**Fix:**
- Install a CUDA-enabled PyTorch wheel matching your NVIDIA driver in your Python environment, OR
- Use **ONNX** engines (**Kokoro-82M ONNX**, **Piper ONNX**) or **Edge-TTS (`$0`)**, which synthesize in milliseconds without requiring PyTorch CUDA.

---

### Gated Hugging Face model fails with `HTTP 401` / `403`

**Fix:**
1. Open the model page on Hugging Face and click **Agree / Accept license**.
2. Create a **Read** token at [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens).
3. In **Settings › TTS Model Hub**, click **Connect Hugging Face**, paste your `hf_...` token, and click **Save & Verify**.

---

### Managing or Removing Python TTS Runtimes

Open **Settings › TTS Model Hub › Runtimes** to **Install** or **Remove** individual engines (`edge-tts`, `piper-tts`, `kokoro-onnx`, `transformers`, `qwen-tts`, `chatterbox-tts`, `parler-tts`, `kittentts`, `f5-tts`) in 1 click without affecting shared packages like `torch` or `numpy`. See **[TTS Suite & Model Hub](./tts-and-model-hub.md)**.

![TTS Model Hub hardware diagnostics and compatibility badges](./assets/screenshots/tts-model-hub.png)
*Check your detected GPU/VRAM, `PyTorch` build (`+cpu` vs CUDA), `FFmpeg`/`eSpeak` status, and compatibility badges (`Optimal` / `Compatible` / `Tight`) in **Settings › TTS Model Hub**.*

---

## 6. Language, Backups & Safe Recovery

### Switching Language (100% Multi-Language Support)
Storia Studio is **100% localized** across **English (`en`)**, **Español (`es`)**, **Português (`pt`)**, and **Français (`fr`)** — including the Workspace Shell, Editor, Auto Publisher, Calendar, Analytics, Accounts, Desktop Tray, and Documentation. Switch anytime from the **Language selector** in the top bar or **Settings → General**.

![Settings — Interface and Language switcher for EN, ES, PT, and FR](./assets/screenshots/settings-interface.png)
*Switch between **English**, **Español**, **Português**, and **Français**, toggle Dark/Light themes, and configure interface density in **Settings › Interface & Language**.*

### What to Back Up Before Moving Computers
Back up these three locations together:

| Item | Default Location | Purpose |
|---|---|---|
| **Projects & Exports** | `<dataDir>/projects/` | All `project.json` files, assets, covers, and exported MP4s |
| **Publisher Database** | `<modelsDir>/config/publisher.db` | Connected accounts, calendar schedule, campaigns, queue, and analytics |
| **Encryption Master Key** | `~/.storia-studio/.vault.key` | **Required** to decrypt saved API keys and OAuth tokens in `publisher.db` and `connectivity.json` |

::: danger Keep `.vault.key` Private and Backed Up
- **Never commit or share `~/.storia-studio/.vault.key`** — it decrypts your local API keys and OAuth tokens.
- If you copy `publisher.db` to a new machine **without** `.vault.key`, previously saved tokens cannot be decrypted and you will simply need to re-enter your API keys / reconnect OAuth accounts.
:::

---

## 7. Still Need Help?

- **Community Support (Discord):** Join our official server at [discord.gg/ahJM3hyFWr](https://discord.gg/ahJM3hyFWr) and share the output of `pnpm doctor` plus any error line from **Settings → Remote (Tunnel)** or **Publisher → Queue**.
- **Bug Reports:** Open an issue on GitHub with your OS, Storia Studio version, steps to reproduce, and sanitized logs *(never paste API keys or `.vault.key`!)*.

---

[← Social Accounts Guide](./social-accounts-guide.md) · [MCP Tutorial →](./mcp-tutorial.md)
