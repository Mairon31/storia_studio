# Démarrage et installation

## 1. Installation Desktop (Recommandée)

Téléchargez l'installateur natif pour votre système d'exploitation depuis l'onglet **Releases** de ce dépôt GitHub (canal **Stable** ou **Nightly**) :

| Système d'exploitation | Paquet recommandé |
|---|---|
| **Windows (`x64`)** | Installateur NSIS (`*-setup.exe`) |
| **macOS (`arm64` Apple Silicon / `x64` Intel)** | Image disque (`*.dmg`) |
| **Linux (`x64`)** | `*.AppImage`, Debian/Ubuntu (`*.deb`) ou Fedora/RHEL (`*.rpm`) |

### Prérequis système

- **Node.js `>= 22.0.0`** — Exécute le moteur serveur local de Storia Studio.
- **FFmpeg dans le `PATH`** — Nécessaire pour l'export MP4, le DSP audio (`denoise` / `-16 LUFS`), Auto Jump-Cut, Beat Grid et la mesure exacte de durée.
- **Playwright Chromium** — Utilisé pour l'export 1:1 sans interface (*headless*) et `capture_frame`.
- **Python `3.10+`** *(optionnel)* — Uniquement nécessaire pour la transcription hors ligne `faster-whisper` ou la synthèse vocale neuronale locale (`piper` / `kokoro-onnx`).

> **Astuce :** Sur macOS, Storia Studio détecte automatiquement Homebrew (`/opt/homebrew/bin`, `/usr/local/bin`), `nvm`, `volta` et `fnm`, même lorsqu'il est lancé depuis le Finder.

## 2. Assistant de premier démarrage (Onboarding)

![Assistant de premier démarrage en 6 étapes](../assets/screenshots/onboarding-wizard.png)
*Étape 1 de l'assistant (Onboarding) : vérification CPU/RAM, FFmpeg, encodeur GPU (`h264_nvenc`), Python, langue, thème et format par défaut.*

![Paramètres — Interface et langue](../assets/screenshots/settings-interface.png)
*Changez la langue (`EN`, `ES`, `PT`, `FR`), le thème clair/sombre, la densité, les raccourcis, les zones sûres et les formes d'onde dans **Paramètres › Interface & langue**.*

Au premier lancement, Storia Studio ouvre un **Assistant de configuration** guidé en 6 étapes :

1. **Bienvenue et diagnostics :** vérifie CPU, RAM, FFmpeg, encodeurs matériels GPU (NVENC / VideoToolbox / VAAPI) et Python ; permet de choisir la **langue** (`English`, `Español`, `Português`, `Français`), le thème (sombre/clair) et le format/résolution/FPS par défaut.
2. **Dossiers de données :** conserve les emplacements natifs du système ou permet de choisir des dossiers personnalisés pour **Projets**, **Modèles IA / Cache** et un **Dossier d'assets personnel** optionnel.
3. **Bibliothèques gratuites :** active les sources publiques sans clé API (`Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive`, `Game & Pixel Art Sprites`, `OpenMoji` et `Storia SVG Backgrounds`).
4. **Voix TTS et Whisper :** choisit votre moteur TTS par défaut (**Windows SAPI**, **macOS Say**, **Piper**, **Kokoro**, **ElevenLabs**, **OpenAI**), la taille du modèle Whisper et le téléchargement en 1 clic de voix hors ligne.
5. **Réseau local, tunnels et MCP :** sélectionne le mode privé (`localhost`) ou Wi-Fi (`LAN`), installe `cloudflared` ou `ngrok` et configure la sécurité Zero-Trust de `/mcp`.
6. **Résumé :** crée optionnellement un projet de démonstration initial et enregistre les réglages dans `onboarding.json` et `~/.storia-studio/desktop-bootstrap.json`.

> Vous pouvez rouvrir l'assistant à tout moment depuis **Paramètres › Système › Ouvrir l'assistant**.

## 3. Lancer depuis les sources (Développement)

![Tableau de bord des projets avec couvertures WebGL2](../assets/screenshots/home-dashboard.png)
*Vue **Projets** avec couvertures WebGL2 automatiques et modèles rapides `9:16`, `16:9` et `1:1`.*

```bash
# 1. Cloner le dépôt
git clone <url-du-depot>
cd storia_studio

# 2. Installer les dépendances du workspace (Node >= 22 et pnpm 11)
pnpm install

# 3. Compiler tous les paquets du workspace
pnpm build

# 4. Vérifier l'environnement (Node, FFmpeg, encodeurs GPU, Chromium)
pnpm doctor

# 5. (Optionnel) Générer un projet de démonstration
pnpm seed:demo

# 6. Démarrer Studio Web (localhost:5173) et le serveur local (localhost:4310)
pnpm dev
```

### Commandes utiles du monorepo

```bash
# Vérification des types et suite complète de tests
pnpm typecheck
pnpm test

# Exporter un projet directement depuis le terminal
pnpm export --project demo_episodum_paradox --resolution 1080p --fps 30 --encoder auto

# Lancer le serveur MCP via stdio
pnpm start:mcp
```

## 4. Variables d'environnement (Optionnelles)

| Variable | Défaut | Description |
|---|---|---|
| `STORIA_LANG` | `en` | Langue par défaut du serveur/desktop (`en`, `es`, `pt`, `fr`). |
| `STORIA_SERVER_HOST` | `127.0.0.1` | Interface d'écoute (`0.0.0.0` pour le LAN). |
| `STORIA_SERVER_PORT` | `4310` | Port local HTTP/WebSocket. |
| `STORIA_DATA_DIR` | Racine du dépôt / AppData | Répertoire racine inscriptible pour `projects/` et `models/`. |
| `STORIA_PROJECTS_DIR` | `<dataDir>/projects` | Projets et fichiers MP4 exportés. |
| `STORIA_MODELS_DIR` | `<dataDir>/models` | Modèles TTS, cache des bibliothèques, audios utilisateur, binaires de tunnel et configuration. |
| `STORIA_VAULT_KEY_PATH` | `~/.storia-studio/.vault.key` | Clé maîtresse `AES-256-GCM` 256 bits en dehors du dépôt. |
| `STORIA_MCP_TOKEN` | *(généré automatiquement)* | Jeton Bearer statique optionnel pour `/mcp`. |

---

[← Retour à l'accueil](./index.md) · [Suivant : Guide rapide de l'éditeur →](./editor-guide.md)
