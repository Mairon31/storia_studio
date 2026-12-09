# Security Policy

## Architecture & Built-In Protections

Storia Studio is engineered as a **local-first** application with **Zero-Trust** hardening for LAN, remote tunnels (`Cloudflare` / `ngrok`), **Auto Publisher social accounts**, and Model Context Protocol (MCP) integrations:

- **Encrypted Secret Vault (`AES-256-GCM`):** TTS API keys (**Hugging Face tokens**, **Google Gemini**, **Google Cloud TTS**, ElevenLabs, OpenAI, VoiceStudio, Custom HTTP API), **Pexels / Pixabay / Wallhaven media library API keys**, tunnel tokens, remote access codes, **Publer / Buffer / Metricool API keys**, and **social OAuth 2.0 Client Secrets, Access Tokens, and Refresh Tokens** are encrypted on disk with a machine-local 256-bit master key stored outside the repository (`~/.storia-studio/.vault.key`, `0600` permissions). Secrets are never stored in plaintext inside `publisher.db` or JSON config files, never returned in plaintext over REST, and are scrubbed from error messages and logs.
- **Strict Local-Admin Isolation:** credential management, **Hugging Face Hub model downloads/token verification (`/api/tts/hf/*`) and Python runtime management (`/api/tts/runtime/*`)**, **media library API key mutations (`/api/libraries/credentials`)**, **social bridge configuration/sync (`/api/publisher/bridges/*`)**, **social OAuth app/account mutations (`/api/publisher/accounts/*`)**, tunnel controls, OAuth revocation, library configuration, onboarding, language persistence, and updater actions strictly require a direct loopback request (`127.0.0.1` / `localhost`) with no proxy or MCP headers (`401` / `403 Forbidden` otherwise).
- **Ephemeral Signed Media Staging:** when publishing via APIs that fetch video by HTTPS URL (Native Instagram Reels, Buffer, Metricool), Storia Studio generates a single-purpose expiring random token (`/api/publisher/media-stage/:token.mp4`) scoped exclusively to that specific export artifact (`Cache-Control: no-store`, `Accept-Ranges: bytes`). Tokens expire automatically after upload completion.
- **Zero-Trust Remote Tunnel Gate:** traffic arriving via public tunnels or reverse proxies must present a valid **OAuth 2.1 + PKCE (`S256`)** token, MCP Bearer token, or signed **`HttpOnly; SameSite=Lax; Secure`** mobile session cookie issued via `/auth/remote?code=...`. Rotating the mobile link immediately revokes all active mobile sessions.
- **Remote MCP Filesystem Restriction:** over Streamable HTTP (`/mcp`), arbitrary host filesystem read/write tools (`import_local_asset`, `replace_project_asset(local_file)`, `capture_frame(saveToPath)`) are disabled. Even in local `stdio` mode, sensitive credential paths (`.vault.key`, `.ssh`, `.aws`, `.gnupg`, `.env`, etc.) are blocked.
- **Anti-SSRF Protection:** remote library previews, imports, and CIMD fetches enforce HTTPS-only URLs, block loopback/RFC1918/link-local/cloud-metadata DNS targets, and revalidate every redirect hop. Remote font library downloads (`/api/fonts/library/*`) additionally restrict traffic to an explicit trusted HTTPS host allowlist (`api.fontsource.org`, `cdn.jsdelivr.net`, `fonts.googleapis.com`, `fonts.gstatic.com`, `api.fontshare.com`, `cdn.fontshare.com`) with manual per-hop redirect validation.
- **Anti-XSS & Upload Hardening:** uploaded SVGs are sanitized (`<script>`, `<foreignObject>`, `on*`, `javascript:`), served with `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox`; uploaded and downloaded font files (`.ttf`, `.otf`, `.woff2`, `.woff`, max `15 MB`) enforce strict binary **magic-byte** validation, sanitized filenames (no path traversal), and `X-Content-Type-Options: nosniff`; executable/HTML uploads are rejected.
- **Update Integrity (SHA-256):** every downloaded runtime archive or installer is cryptographically verified against its published **SHA-256** checksum before extraction or execution.

![Settings — Encrypted API Keys Vault AES-256-GCM](./assets/screenshots/settings-apis-vault.png)
*All cloud TTS API keys and Hugging Face tokens are stored in the local `AES-256-GCM` vault and restricted to direct loopback (`127.0.0.1`) admin access.*

![Settings — Local Network Zero-Trust MCP Bearer token and OAuth 2.1](./assets/screenshots/settings-network.png)
*Local-only vs. LAN bind controls, OAuth 2.1 + PKCE status, and masked/rotatable MCP Bearer token inside **Settings › Local Network (LAN)**.*

## Reporting a Vulnerability

If you discover a security vulnerability, please **do not** open a public GitHub issue with exploit details. Contact the repository maintainer privately via GitHub Security Advisories with:

1. Affected endpoint, MCP tool, or file path.
2. Minimal reproduction steps or proof of concept.
3. Estimated impact and suggested mitigation (if known).
