# Tutoriel pas à pas : Créer une vidéo complète avec l'IA via MCP

Avec **Storia Studio MCP**, vous confiez un script et une direction créative à votre agent IA favori (**Gemini Web**, **ChatGPT Web**, **Claude Web / Desktop**, **Claude Code CLI**, **OpenAI Codex CLI**, **OpenCode**, **Google Antigravity** ou **Cursor**) et vous le regardez **monter toute la vidéo en direct dans votre éditeur** : scènes, personnages articulés, cadrage caméra, voix off TTS, sous-titres synchronisés, musique avec auto-ducking, effets sonores, contrôle visuel image par image et export final en MP4.

---

## Résultat réel de test

Ce short vertical (`9:16`, 1m 22s) a été assemblé avec le flux **Storia Studio** à partir d'un script narratif :

<ShortsDemoCard
  video-id="z7JmIlhiaOs"
  title="La machine à remonter le temps qui ne vous laisse pas revenir"
  subtitle="Test réel assemblé dans Storia Studio — narration animée 9:16 avec sous-titres dynamiques, rythme visuel, musique et SFX."
/>

---

## Étape 1 — Préparer Storia Studio sur votre machine

![Paramètres — Réseau local LAN et jeton Bearer MCP](../assets/screenshots/settings-network.png)
*Activez **Streamable HTTP (`/mcp`)**, copiez ou renouvelez votre jeton Bearer masqué et consultez vos adresses locales/LAN dans **Paramètres › Réseau local (LAN)**.*

![Centre de contrôle IA et MCP](../assets/screenshots/ai-mcp-workspace.png)
*Dans **IA & MCP**, sélectionnez votre client IA, choisissez le profil d'outils (`Optimisé` ou complet) et copiez la config JSON/TOML ou le prompt complet.*

1. Lancez **Storia Studio Desktop** (ou exécutez `pnpm dev` depuis les sources).
2. Ouvrez **Paramètres › Réseau local (LAN)** et vérifiez que :
   - **Activer le point d'accès distant `/mcp` (Streamable HTTP)** est activé.
   - **Exiger un jeton Bearer pour les connexions MCP distantes** est activé (recommandé).
3. Copiez ou gardez à portée de main votre **Jeton de sécurité MCP** (`storia_mcp_...`) sur cet écran.

---

## Étape 2 — Connecter votre agent IA (SANS ou AVEC tunnel)

![Paramètres — Tunnel distant Cloudflare et ngrok](../assets/screenshots/settings-remote-tunnel.png)
*Pour les agents web, configurez **Cloudflare Tunnel** ou **ngrok** dans **Paramètres › Distant (Tunnel)** et copiez la **Service URL** HTTP exacte (par défaut `http://127.0.0.1:4310`).*

| Scénario | Option recommandée | Idéal pour |
|---|---|---|
| **Votre IA tourne sur le même PC que Storia Studio** | **Option A — Sans tunnel (Local)** | Claude Code CLI, Claude Desktop, Codex CLI, OpenCode, Google Antigravity, Cursor / VS Code |
| **Votre IA est sur le web ou sur un autre appareil** | **Option B — Tunnel HTTPS (Distant)** | Gemini Web, ChatGPT Web, Claude Web ou CLI distante |

### Option A — Sans tunnel (Machine locale)

#### A1. HTTP local (`http://localhost:4310/mcp`) — Configuration la plus rapide

::: code-group

```bash [Claude Code CLI]
claude mcp add --transport http storia-studio "http://localhost:4310/mcp" \
  --header "Authorization: Bearer VOTRE_JETON_MCP"
```

```toml [Codex CLI (~/.codex/config.toml)]
[mcp_servers.storia_studio]
url = "http://localhost:4310/mcp"

[mcp_servers.storia_studio.http_headers]
Authorization = "Bearer VOTRE_JETON_MCP"
```

```json [OpenCode (opencode.json)]
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "storia_studio": {
      "type": "remote",
      "url": "http://localhost:4310/mcp",
      "headers": {
        "Authorization": "Bearer VOTRE_JETON_MCP"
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
        "Authorization": "Bearer VOTRE_JETON_MCP"
      }
    }
  }
}
```

:::

#### A2. `stdio` local
Copiez la configuration prête à l'emploi dans **Paramètres › MCP pour IA › Mode : Local stdio** :

```json
{
  "mcpServers": {
    "storia_studio": {
      "command": "node",
      "args": ["/chemin/vers/storia_studio/apps/mcp/dist/index.js"],
      "env": {
        "STORIA_SERVER_URL": "http://localhost:4310"
      }
    }
  }
}
```

### Option B — Avec tunnel HTTPS (Gemini Web, ChatGPT Web, Claude Web ou CLI distante)

1. Ouvrez **Paramètres › Distant (Tunnel)** dans Storia Studio.
2. Sélectionnez **Cloudflare Tunnel (Recommandé pour l'IA)** :
   - Cliquez sur **Installer cloudflared** s'il n'est pas encore installé.
   - Choisissez **Quick Tunnel gratuit** (`https://xxxx.trycloudflare.com`) ou **URL persistante (Zero Trust Named Tunnel Token)**.
3. Cliquez sur **Démarrer le tunnel maintenant** et copiez l'**URL MCP pour IA** (`https://<votre-tunnel>/mcp`).

> **Note sur ngrok gratuit :** les domaines `*.ngrok-free.*` injectent une page HTML d'avertissement qui bloque la découverte OAuth 2.1 dans **ChatGPT Web** et **Claude Web**. Utilisez **Cloudflare Tunnel** pour les connecteurs web. Pour les clients CLI sur ngrok, Storia inclut automatiquement `--header "ngrok-skip-browser-warning: true"`.

#### Connexion par plateforme

- **Gemini Web :** ajoutez un serveur MCP personnalisé avec `https://<votre-tunnel>/mcp`. Lorsque l'écran **Storia Studio · OAuth 2.1** s'ouvre, collez votre **Jeton de sécurité MCP** et cliquez sur **Autoriser l'accès**.
- **ChatGPT Web :** activez le *Developer Mode* dans **Settings › Apps & Connectors**, ajoutez `https://<votre-tunnel>/mcp` en **OAuth** et approuvez avec votre jeton MCP.
- **Claude Web / Desktop :** ouvrez **Settings › Connectors › Add custom connector**, collez `https://<votre-tunnel>/mcp` et terminez la connexion OAuth 2.1.
- **Claude Code CLI (distant avec OAuth 2.1 automatique) :**
  ```bash
  claude mcp add --transport http storia-studio "https://<votre-tunnel>/mcp"
  ```
- **Codex CLI / OpenCode / Antigravity (distant) :** ouvrez **Paramètres › MCP pour IA**, sélectionnez votre client + **Tunnel HTTPS** et cliquez sur **Copier Config**.

---

## Étape 3 — Vérifier la connexion

Envoyez un test rapide avant de coller votre script complet :

```text
Vérifie la connexion au serveur MCP storia_studio en appelant list_animation_styles, list_tts_providers, inspect_tts_hub et list_projects.
Dis-moi combien de styles visuels, de fournisseurs TTS, de modèles Hugging Face installés et de projets tu vois.
```

---

## Étape 4 — Prompt maître avec votre script (Copier-coller)

```markdown
Produis et monte une vidéo complète dans Storia Studio à l'aide des outils MCP de `storia_studio`.

## Paramètres du projet
- **Nom du projet :** [ex. : paradoxe_machine_temps]
- **Format et qualité :** 9:16 vertical (1080p, 30 FPS) — [passe en 16:9 pour le format paysage]
- **Style visuel :** [Choisis un Phare : storia_editorial | a4_cozy | a5_historical | c1_stylized_3d | c2_kurzgesagt | c5_paper_cutout | c6_scitech_infographic | c7_editorial_cutaway | c10_hybrid_2d3d — ou l'un des 98 styles Lemo-Opuscar, ex. : opuscar_blueprint | opuscar_ink_wash]
- **Voix off (TTS) :** [ex. : edge_tts / huggingface / gemini_tts / google_cloud_tts / windows_sapi / macos_say / piper / kokoro / elevenlabs, français, vitesse 1.0]
- **Sous-titres :** Préréglage karaoké dynamique mot à mot dans les zones sûres Reels/Shorts
- **Musique et SFX :** Musique d'ambiance adaptée avec auto-ducking sous la voix + effets sonores subtils sur les transitions

## Script complet
"""
[COLLE TON SCRIPT COMPLET ICI, DÉCOUPÉ EN SÉQUENCES OU PARAGRAPHES]
"""

## Règles de réalisation obligatoires
1. Appelle d'abord `list_animation_styles` (`collection` : `"storia"` ou `"opuscar"`) et `get_style_direction_guide` pour le style choisi (plus `opuscar-director.md` et `opuscar-technique.md` pour un film Opuscar) afin d'appliquer sa skill complète de direction artistique.
2. Appelle `list_tts_providers` et `list_tts_voices` (ou `inspect_tts_hub` si tu utilises des modèles Hugging Face) pour vérifier quelles voix sont installées et prêtes.
3. Interroge `recommend_style_audio` (ou `search_audio_library`) pour obtenir une musique de fond et des SFX cohérents.
4. Découpe le script en scènes bien rythmées (2,5s–5s par plan), en alternant les cadrages (`wide`, `medium`, `closeup`), en créant des SVG originaux intégrés via `create_svg_asset` (le casting est optionnel — omets les personnages avec `cast: []` lorsque des schémas, coupes ou décors conviennent mieux) et des transitions soignées.
5. Génère ou insère la voix off, synchronise les sous-titres et applique l'auto-ducking sur la musique.
6. **Contrôle qualité visuel obligatoire :**
   - Exécute `audit_project` et corrige tout avertissement de chevauchement, de zone sûre ou d'audio.
   - Appelle `capture_frame` sur au moins 3 instants clés (ouverture, milieu, fin) pour inspecter le rendu réel et ajuster la mise en page, la taille du texte ou le contraste.
7. Préviens-moi dès que la timeline est prête pour que je la relise en direct avant l'export (ou lance `start_export` si demandé).
```

---

## Étape 5 — Itérer en direct en temps réel

Chaque modification MCP se synchronise instantanément par WebSocket dans Storia Studio (et s'affiche dans le **HUD Agent IA** avec annulation en 1 clic) :

- *« Lance `capture_frame` à 14s et vérifie si le personnage chevauche les sous-titres. »*
- *« Passe le style global du projet sur `c5_paper_cutout` et baisse la musique à -12 dB. »*
- *« Parfait — lance `start_export` en 1080p 30 FPS. »*

---

[← Guide rapide de l'éditeur](./editor-guide.md) · [Référence technique MCP et tunnels →](./mcp-and-remote.md)
