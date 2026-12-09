<div align="center">

<img src="../../apps/desktop/src-tauri/icons/icon.png" alt="Storia Studio" width="112" height="112" />

# Storia Studio

**Studio de montage, d'animation vidéo 2D & Rétro et de publication automatique multiplateforme *local-first*, propulsé par un moteur WebGL2 à 60 FPS, 107 styles d'art visuel et de direction IA (9 Phares + 98 Lemo-Opuscar), un gestionnaire global de polices hors ligne, une interface 100 % en 4 langues et un pilotage IA en direct via MCP.**

<p>
  <a href="../../README.md">English</a> ·
  <a href="./README.es.md">Español</a> ·
  <a href="./README.pt.md">Português</a> ·
  <strong>Français</strong> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./README.ru.md">Русский</a> ·
  <a href="./README.hi.md">हिन्दी</a>
</p>

<p>
  <img src="../assets/badge-version.svg" alt="v0.2.3" />
  <img src="../assets/badge-platforms.svg" alt="Windows · macOS · Linux" />
  <img src="../assets/badge-engine.svg" alt="WebGL2 · Rust Tauri v2" />
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="Communauté Discord" />
  </a>
</p>

<p>
  <a href="#téléchargement-et-démarrage-rapide">Télécharger</a> ·
  <a href="../fr/getting-started.md">Documentation</a> ·
  <a href="../fr/auto-publisher.md">Auto Publisher</a> ·
  <a href="../fr/social-accounts-guide.md">Guide des comptes sociaux</a> ·
  <a href="../fr/mcp-tutorial.md">Tutoriel IA (MCP)</a> ·
  <a href="../fr/troubleshooting.md">Aide &amp; FAQ</a> ·
  <a href="https://discord.gg/ahJM3hyFWr">Discord</a>
</p>


<br />

<img src="../assets/screenshots/editor-workspace.png" alt="Storia Studio — Éditeur WebGL2 60 FPS sans distraction avec rigs 2D, sous-titres karaoké et timeline multipiste" width="100%" />

<p><sub><em>Éditeur WebGL2 plein écran (60 FPS) avec rigs 2D articulés, sous-titres karaoké mot à mot, Inspecteur en direct et formes d'onde multipistes.</em></sub></p>

</div>

---

## Qu'est-ce que Storia Studio ?

**Storia Studio** est un éditeur vidéo non linéaire (NLE) *local-first* et une **suite de publication sociale** conçus pour les créateurs de contenus narratifs, éducatifs, formats courts (Shorts/Reels/TikTok) et d'animation 2D ou rétro. Il fonctionne **100 % en local** sur Windows, macOS et Linux, garde vos projets et identifiants chiffrés sur votre machine (`AES-256-GCM`), prend en charge **l'anglais, l'espagnol, le portugais et le français à 100 %** (Desktop, Studio Web, API et Documentation), publie directement sur **7 réseaux sociaux** (via **Publer / Buffer / Metricool** ou **OAuth 2.0 Natif**) et permet aux agents IA de diriger votre timeline et planifier vos campagnes en direct via le **Model Context Protocol (MCP)**.

## Aperçu visuel

<table>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/home-dashboard.png" alt="Tableau de bord unifié" width="100%" />
      <br /><sub><strong>Tableau de bord unifié</strong> — Couvertures WebGL2 automatiques, filtres <code>9:16</code> / <code>16:9</code> / <code>1:1</code> et navigation rapide.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/styles-customization.png" alt="Styles d'animation complets" width="100%" />
      <br /><sub><strong>107 styles d'art visuel et de direction IA</strong> — Vue dédiée <strong>Styles</strong> sur l'accueil avec <strong>9 styles Phares Storia</strong> (Storia Editorial 2D, Cartoon &amp; 3D World, Kurzgesagt, 3D Clay, Paper Cutout, Sci-Tech Lab, Editorial Cutaway, Cozy Storytelling, Historical Cartoon) + <strong>98 styles cinéma Lemo-Opuscar</strong>.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/tts-model-hub.png" alt="TTS (12 moteurs) et Model Hub (BETA)" width="100%" />
      <br /><sub><strong>TTS (12 moteurs) et Model Hub (BETA)</strong> — Diagnostic GPU/VRAM en direct, modèles Hugging Face notés et runtimes Python en 1 clic.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-calendar.png" alt="Calendrier et Smart Scheduler IA" width="100%" />
      <br /><sub><strong>Calendrier et Smart Scheduler IA</strong> — Planification glisser-déposer sur 7 réseaux sociaux avec créneaux optimaux IA.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-analytics.png" alt="Tableau de bord analytique" width="100%" />
      <br /><sub><strong>Tableau de bord analytique</strong> — Vues, durée de visionnage, rétention, CTR, engagement et exports CSV/JSON.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/export-modal.png" alt="Export FFmpeg 1:1 GPU" width="100%" />
      <br /><sub><strong>Export FFmpeg 1:1 GPU</strong> — Rendu parallèle <code>NVENC</code> / <code>VideoToolbox</code> / <code>VAAPI</code>, flou de mouvement et mastering <code>-16 LUFS</code>.</sub>
    </td>
  </tr>
</table>

## Points forts

| Capacité | Ce qui est inclus |
|---|---|
| **Moteur WebGL2 à 60 FPS & Espace minimaliste** | Éditeur plein écran sans distraction, aperçus automatiques de couverture WebGL2, aperçu déterministe en `9:16`, `16:9`, `1:1` et jusqu'en **4K**, timeline multipiste aimantée avec formes d'onde Web Audio, B-roll MP4/WebM + Chroma Key, éditeur de courbes, Beat Grid, éditeur SVG en direct et Annuler/Rétablir atomique. |
| **Auto Publisher, Calendrier, Campagnes & Analytique** | Publiez vos projets terminés directement sur **YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn et Pinterest** via **Publer API** (envoi MP4 direct jusqu'à 200 Mo, sans tunnel), **Buffer GraphQL**, **Metricool** ou **OAuth 2.0 Natif Direct**. Inclut modèles d'export FFmpeg, métadonnées IA (5 tons × 6 langues), Calendrier par glisser-déposer, Smart Scheduler IA, Campagnes multi-jours, file SQLite WAL et tableau de bord Analytique. |
| **107 styles d'art visuel et de direction IA** | Section dédiée **Styles** dans l'espace principal réunissant **9 styles Phares Storia** avec couvertures SVG et guides `SKILL.md` approfondis (**Storia Editorial 2D**, **Cozy Storytelling**, **Historical Cartoon**, **3D Clay & Toon Studio**, **Kurzgesagt**, **Paper Cutout**, **Sci-Tech Lab**, **Editorial Cutaway** et **Cartoon & 3D World** adapté de `mromidev/claude-animated-shorts`), plus **98 styles cinéma Lemo-Opuscar** sur 15 catégories (`lemomo-ai/lemo-opuscar`, guides `STYLE.md` CC BY-NC 4.0, couvertures CC BY 4.0). |
| **Personnages 2D articulés (casting optionnel)** | Cinématique inverse (IK) jambes et bras, rigs dédiés (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d`), 24 tenues par rôle, 26+ coiffures, poses, expressions, clignement/respiration organique et casting strictement optionnel (`cast: []`). |
| **Gestionnaire global de polices hors ligne** | Nouvelle section **Paramètres › Polices** pour importer des polices locales multi-graisses (`.ttf`, `.otf`, `.woff2`, `.woff`) ou rechercher, prévisualiser en direct et télécharger **2 290+ polices gratuites** sans clé API depuis **Google Fonts**, **Fontshare** (*Satoshi*, *Clash Display*, etc.) et **Fontsource Open Source**, stockées dans `<modelsDir>/fonts/` avec validation des *magic bytes*, liste blanche HTTPS anti-SSRF, sélecteurs réactifs (`VisualFontPicker`, Brand Kits) et parité 1:1 hors ligne à l'export FFmpeg. |
| **Sous-titres, Whisper & TTS (12 fournisseurs)** | 39 préréglages façon CapCut/Reels avec karaoké mot à mot, transcription hors ligne **Whisper**, coupe automatique des silences (Auto Jump-Cut), **12 moteurs TTS** (**Windows SAPI**, **macOS Say**, **Edge-TTS Neural 0 €**, **Hugging Face TTS Hub [BETA]**, **Google Gemini TTS**, **Google Cloud Chirp 3 HD**, **Piper ONNX**, **Kokoro-82M**, **ElevenLabs**, **VoiceStudio**, **OpenAI**, **API HTTP personnalisée**) et téléchargement local de modèles évalués pour votre matériel. |
| **Exportation 1:1 avec FFmpeg** | Rendu parallèle GPU (`NVENC`, **macOS VideoToolbox**, Linux `VAAPI`/`QSV`) ou CPU (`libx264`), flou de mouvement sous-image, générateur de miniatures/couvertures et mastering audio 2 passes à **`-16 LUFS`** EBU R128. |
| **Bibliothèques gratuites & Audio personnel** | Des millions de SVG, icônes, musiques et SFX CC0/CC-BY sans clé API (**Openverse**, **Iconify**, **Wikimedia Commons**, **Internet Archive**, **OpenMoji**) avec `credits.txt` automatique, importateur audio/SFX/musique personnel et Packs communautaires. |
| **IA en direct (90 outils MCP) & Zero-Trust** | Transport bidirectionnel `stdio` et Streamable HTTP `/mcp` (incluant **9 outils MCP Auto Publisher** et **les outils d'inspection du Hub TTS Hugging Face**) avec **OAuth 2.1 + PKCE + CIMD** (Claude Code, Claude, ChatGPT, Codex, OpenCode, Antigravity, Gemini), diagnostics `502` Cloudflare Tunnel persistant, Brand Kits, paquets `.storia`, coffre `AES-256-GCM` et app native **Rust (Tauri v2)**. |

## Téléchargement et démarrage rapide

### Application Desktop (Windows · macOS · Linux)

Téléchargez l'installateur natif pour votre système depuis l'onglet **Releases** de ce dépôt :

- **Stable (`v*`) :** recommandé pour la production quotidienne (`.exe`, `.msi`, `.dmg`, `.AppImage`, `.deb`, `.rpm`).
- **Nightly (`nightly`) :** compilé automatiquement à chaque commit sur `master`. Passez de **Stable** à **Nightly** à tout moment dans **Paramètres › Mises à jour** pour une mise à jour interne vérifiée par SHA-256 avec redémarrage automatique.

Au premier lancement, un **assistant d'initialisation (Onboarding)** en 6 étapes configure votre langue, vos dossiers, les bibliothèques gratuites, les modèles vocaux et les préférences réseau.

### Depuis les sources

```bash
pnpm install
pnpm build
pnpm dev
```

## Documentation et aide utilisateur

Les guides complets, tutoriels pas à pas et fiches de dépannage en français se trouvent dans [`docs/fr/`](../fr/getting-started.md) (disponibles en **English**, **Español**, **Português** et **Français** sur GitHub Pages) :

- **[Démarrage et installation](../fr/getting-started.md)** — Prérequis, installateurs Desktop, assistant d'Onboarding et commandes de développement.
- **[Guide rapide de l'éditeur](../fr/editor-guide.md)** — Espace de travail minimaliste, galerie des Styles, gestionnaire global de polices, titres centrés en espace écran, import de vos audios/SFX/musiques, Brand Kits, raccourcis et export MP4.
- **[Suite TTS & Hub de Modèles (BETA)](../fr/tts-and-model-hub.md)** — 12 fournisseurs TTS (Edge-TTS, Hugging Face TTS Hub, Gemini TTS, Google Cloud Chirp 3 HD, Piper, Kokoro, ElevenLabs, OpenAI), score de compatibilité GPU/VRAM et gestion des runtimes Python en 1 clic.
- **[Auto Publisher, Calendrier, Campagnes et Analytique](../fr/auto-publisher.md)** — Flux complet de publication sociale automatisée, modèles d'export, métadonnées IA, Calendrier de Contenu, Campagnes, Analytique et 9 outils MCP.
- **[Guide de connexion des comptes sociaux](../fr/social-accounts-guide.md)** — Tutoriels pas à pas pour **Publer**, **Buffer**, **Metricool** et **OAuth 2.0 Natif Direct** (YouTube, TikTok, Instagram, Facebook, X, LinkedIn, Pinterest).
- **[Centre d'aide, FAQ et dépannage](../fr/troubleshooting.md)** — Résoudre les erreurs Service URL Cloudflare `502 Bad Gateway`, les problèmes d'URL ngrok, OAuth `access_denied` / `redirect_uri_mismatch`, FFmpeg/GPU, l'auth MCP et les sauvegardes `.vault.key`.
- **[Tutoriel IA pas à pas (MCP)](../fr/mcp-tutorial.md)** — Connectez Gemini, ChatGPT, Claude Code, Codex, OpenCode ou Antigravity (localement ou via tunnel) avec un prompt maître prêt à l'emploi et une démo en direct.
- **[Architecture et moteur créatif](../fr/architecture.md)** — Structure du monorepo, 107 styles d'art visuel (9 Phares + 98 Lemo-Opuscar), API des polices, rigs de personnages, moteur SQLite Auto Publisher et pipeline FFmpeg.
- **[Référence technique MCP et accès distant](../fr/mcp-and-remote.md)** — RFC 9728, OAuth 2.1 + PKCE, CIMD, Cloudflare Tunnels persistants vs ngrok et modèle Zero-Trust.
- **[Releases, canaux et mises à jour](../fr/releases-and-updates.md)** — Canaux Stable/Nightly, mise à jour interne vérifiée SHA-256 et compilation Rust locale.
- **[Politique de sécurité](../../SECURITY.md)** — Coffre chiffré `AES-256-GCM`, isolement d'administration locale, staging média éphémère et signalement de vulnérabilités.

## Communauté et contributions

Rejoignez notre communauté officielle **Discord** pour les actualités, les versions Stable/Nightly, le support et les futures intégrations dans Storia Studio :

<p>
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="Rejoindre le Discord de Storia Studio" />
  </a>
</p>

Vous souhaitez proposer une correction ou une amélioration ? Consultez d'abord [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Licence

Copyright © 2026 Mairon Mayorga. Tous droits réservés.  
Le fork est autorisé uniquement pour contribuer des améliorations et corrections au dépôt principal. Consultez [LICENSE.md](../../LICENSE.md) pour les conditions complètes de licence.
