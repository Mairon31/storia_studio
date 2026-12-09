# Releases, Channels & Automatic Updates

Storia Studio ships two official cross-platform release tracks (Windows, macOS, and Linux) built transparently via GitHub Actions:

| Channel | Trigger | Manifest | Best For |
|---|---|---|---|
| **Stable** | Tagged releases `v*` (e.g. `v0.2.5`) | `latest-stable.json` | Daily production stability. |
| **Nightly** | Automatic on every code `push` to `master` | `latest-nightly.json` | Testing the newest features as soon as they land. |

## 1. Choosing a Channel & Updating In-App

1. Open **Settings › Updates** in Storia Studio.
2. Choose **Stable (Recommended)** or **Nightly (Every master commit)**.
3. Keep **Automatically check for updates when Storia Studio starts** enabled.

![Settings — Storia Studio Updates Stable and Nightly channels](./assets/screenshots/settings-updates.png)
*Switch between **Stable** (`v*` releases) and **Nightly** (every `master` commit) channels and trigger SHA-256 verified internal updates in **Settings › Updates**.*

### How In-Place Internal Updates Work

- On **Nightly**, Storia Studio compares your installed **commit SHA** against `latest-nightly.json`.
- On **Stable**, it compares SemVer against `latest-stable.json`.
- Clicking **Update & Restart** in Desktop mode:
  1. Downloads the compact cross-platform internal runtime archive (`storia-runtime-*.tar.gz`) with live progress.
  2. Verifies its **SHA-256** checksum (aborts automatically on mismatch).
  3. Safely extracts it into `<modelsDir>/runtime-releases/`, activates it in `desktop-bootstrap.json`, and keeps the previous runtime for rollback.
  4. Restarts the local server and reloads the window directly on the new version — no OS installer dialogs required.

## 2. Preventing Redundant Nightly Builds

`.github/workflows/release-nightly.yml` automatically skips builds when:
- A commit only touches `*.md`, `docs/**`, `LICENSE*`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.github/workflows/ci.yml`, or `.github/workflows/pages.yml`.
- A commit message includes `[skip nightly]` or `[skip release]`.

Nightly always updates the single rolling `nightly` pre-release (`make_latest: false`) and cleans stale assets so Stable remains *Latest*.

## 3. Building Native Desktop Installers Locally

Requires **Rust stable (`rustup`)**, Node.js 22+, and pnpm 11:

```bash
pnpm desktop:icons      # Regenerate native icons (.png, .ico, .icns)
pnpm desktop:bundle     # Stage minimal production runtime bundle
pnpm desktop:dev        # Run native Tauri v2 desktop app in dev mode
pnpm desktop:build      # Build OS installers + storia-launcher
pnpm desktop:launcher   # Build standalone Rust CLI launcher only
```

---

[← MCP Technical Reference](./mcp-and-remote.md) · [Next: Security Policy →](./security.md)
