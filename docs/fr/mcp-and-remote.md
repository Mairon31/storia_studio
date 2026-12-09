# Référence technique MCP et accès distant

Storia Studio implémente nativement le **Model Context Protocol (MCP)** (`2025-11-25`) afin que les clients IA (**Claude Code**, **Claude Web/Desktop**, **ChatGPT**, **Codex CLI**, **OpenCode**, **Google Antigravity**, **Gemini**, **Cursor**) puissent inspecter les images rendues, éditer les scènes, gérer les Brand Kits, synchroniser les sous-titres, importer des ressources, lancer des exports MP4 et automatiser en direct la **publication et la planification sur les réseaux sociaux**.

---

## 1. Mode local (`stdio`)

1. Compilez le workspace (`pnpm build`).
2. Utilisez `scripts/mcp-config.example.json` en pointant vers `apps/mcp/dist/index.js` :

```json
{
  "mcpServers": {
    "storia-studio": {
      "command": "node",
      "args": ["/chemin/vers/storia_studio/apps/mcp/dist/index.js"],
      "env": {
        "STORIA_SERVER_HOST": "127.0.0.1",
        "STORIA_SERVER_PORT": "4310"
      }
    }
  }
}
```

---

## 2. Mode distant (`Streamable HTTP` sur `/mcp`, OAuth 2.1 et CIMD)

![Paramètres — Réseau local et Streamable HTTP /mcp](../assets/screenshots/settings-network.png)
*Mode local vs. LAN, port du serveur, point `/mcp`, état OAuth 2.1 + PKCE et jeton Bearer dans **Paramètres › Réseau local (LAN)**.*

Ouvrez **Paramètres › Distant (Tunnel)** ou **Paramètres › MCP pour IA** :

- **Tunnels HTTPS intégrés :** prend en charge **Cloudflare Tunnel** (recommandé pour les connecteurs IA web et le staging vidéo social) et **ngrok**, avec installation des binaires en 1 clic.
- **Conformité aux standards :**
  - **RFC 9728** Protected Resource Metadata (`/.well-known/oauth-protected-resource` et `/.well-known/oauth-protected-resource/mcp`).
  - **RFC 8414 et OIDC** Authorization Server Metadata avec `client_id_metadata_document_supported: true`.
  - **OAuth 2.1 + PKCE (`S256`)** avec enregistrement dynamique de clients (RFC 7591), ports loopback éphémères RFC 8252 §7.3 (Claude Code, Codex, OpenCode) et **CIMD** (Google Antigravity).
  - **Lien mobile en 1 clic :** émet un cookie signé `HttpOnly; SameSite=Lax; Secure` pour éditer depuis smartphone/tablette ; la rotation du lien révoque immédiatement toutes les sessions mobiles actives.

---

## 3. Cloudflare Tunnel persistant (Jeton nommé) et prévention des erreurs `502`

![Paramètres — Cloudflare Tunnel persistant et Service URL HTTP](../assets/screenshots/settings-remote-tunnel.png)
*Le panneau **Connexion distante** affiche `cloudflared`, le mode Named Token, le pont IPv6 `[::1]` actif et la **Service URL** HTTP copiable pour éviter les erreurs `502` (port par défaut `4310`).*

Si vous souhaitez un domaine personnalisé permanent (par exemple, `https://studio.votredomaine.com`) pour **MCP**, l'**accès mobile**, les **Redirect URIs OAuth 2.0** et le **staging vidéo Instagram / Buffer / Metricool** :

1. Ouvrez le [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/) → **Networks → Tunnels → Create a tunnel → Cloudflared**.
2. Copiez le **Tunnel Token** (`eyJhIjoi...`).
3. Dans **Public Hostname**, configurez votre route de domaine avec la **Service URL exacte affichée dans Storia Studio** :
   - **Service Type :** `HTTP` *(jamais `HTTPS` — Cloudflare gère automatiquement la terminaison TLS !)*
   - **URL :** `127.0.0.1:4310` *(le serveur local de Storia Studio, PAS le port Vite `localhost:5173` !)*
4. Dans Storia Studio → **Paramètres → Distant (Tunnel) → Cloudflare Tunnel** :
   - Sélectionnez **URL persistante (Jeton de tunnel nommé Zero Trust)**.
   - Collez votre **Tunnel Token** et votre **Domaine persistant** (par ex. `studio.votredomaine.com`).
   - Cliquez sur **Activer le tunnel maintenant**.

::: warning Éviter les erreurs `502 Bad Gateway`
Faire pointer la route Public Hostname de Cloudflare vers `https://localhost:5173` ou `https://127.0.0.1:4310` provoque une erreur **HTTP 502 Bad Gateway**, car Storia Studio sert du HTTP local simple sur `127.0.0.1:4310`. Storia Studio inspecte en continu les journaux ingress de `cloudflared` et affiche une bannière de diagnostic en direct avec la **Service URL** exacte (`http://127.0.0.1:4310`) si la route de votre tableau de bord Cloudflare ne correspond pas.
:::

### À propos de la détection d'URL de tunnel `ngrok`
Lorsque vous utilisez **ngrok**, Storia Studio interroge automatiquement l'API locale en direct de ngrok (`http://127.0.0.1:4040/api/tunnels`) pour identifier le tunnel HTTPS actif qui redirige exactement vers le port de Storia, garantissant que l'URL Studio et l'URL `/mcp` affichées sont toujours justes. Pour **ChatGPT Web** et **Claude Web**, préférez **Cloudflare Tunnel**, car les domaines gratuits `*.ngrok-free.*` affichent une page interstitielle HTML d'avertissement qui bloque la découverte des métadonnées OAuth 2.1.

---

## 4. Outils MCP Auto Publisher (9 outils dédiés)

![Centre de contrôle IA et MCP](../assets/screenshots/ai-mcp-workspace.png)
*Générateur de config MCP, profil d'outils et les 9 outils dédiés Auto Publisher.*

En plus des outils de timeline, casting, assets, sous-titres, audio et export, Storia Studio expose **9 outils MCP Auto Publisher** permettant aux agents IA de gérer toute la distribution sociale de bout en bout :

| Outil MCP | Rôle |
|---|---|
| `publish_video` | Exporte (si nécessaire), génère les métadonnées et publie immédiatement sur un ou plusieurs comptes connectés. |
| `schedule_video` | Planifie une vidéo dans le Calendrier de Contenu à un horodatage ISO-8601 précis ou au meilleur créneau d'engagement du Smart Scheduler IA. |
| `cancel_publication` | Annule une tâche en attente, planifiée ou en cours de nouvelle tentative avant publication. |
| `connect_platform` | Lance un flux de connexion OAuth 2.0 sécurisé approuvé dans le navigateur (ou un compte local de test Sandbox). |
| `disconnect_platform` | Supprime un compte connecté et efface ses identifiants chiffrés *(hôte desktop local uniquement)*. |
| `generate_metadata` | Génère des titres, légendes, descriptions, hashtags, mots-clés et CTA adaptés à chaque plateforme (5 tons, 6 langues). |
| `get_analytics` | Récupère les KPI post-publication (vues, temps de visionnage, rétention, CTR, engagement, abonnés, meilleures vidéos). |
| `get_queue` | Inspecte les tâches de la file persistante par état ainsi que le statut des comptes connectés. |
| `create_campaign` | Crée une campagne automatisée multi-jours (par ex. 20 vidéos sur 30 jours) avec n'importe quel préréglage de croissance. |

Consultez le **[Guide Auto Publisher](./auto-publisher.md)** complet et le **[Guide de connexion des comptes sociaux](./social-accounts-guide.md)** pour tous les détails.

---

## 5. Outils MCP TTS & Hub de Modèles Hugging Face

Storia Studio expose **7 outils MCP dédiés TTS & Hub de Modèles** (**90 outils** au total) compatibles avec l'ensemble des **12 fournisseurs TTS** :

| Outil MCP | Rôle |
|---|---|
| `list_tts_providers` | Liste les 12 fournisseurs TTS (`windows_sapi`, `macos_say`, `edge_tts`, `huggingface`, `gemini_tts`, `google_cloud_tts`, `elevenlabs`, `voicestudio`, `piper`, `kokoro`, `openai`, `custom_api`) et leur état. |
| `list_tts_voices` | Liste les voix disponibles par fournisseur (pour `huggingface`, renvoie uniquement les modèles et voix installés localement). |
| `inspect_tts_hub` | Inspecte le diagnostic matériel (GPU/VRAM, RAM, disque), Python/PyTorch/CUDA, l'état de session HF (sans exposer de jetons), les modèles installés, le catalogue sélectionné et les runtimes Python. |
| `search_huggingface_tts` | Recherche des modèles `text-to-speech` sur Hugging Face filtrés par mots-clés, langue, tri et compatibilité matérielle (`onlyCompatible`). |
| `inspect_huggingface_tts_model` | Inspecte les fichiers, poids, licence, runtime et score de compatibilité de n'importe quel dépôt `auteur/modele`. |
| `generate_tts_voice` | Synthétise une narration en WAV `48 kHz` et l'insère sur la timeline (prend en charge `pitch`, `modelId`, `stylePrompt` et les sous-titres Whisper optionnels). |
| `generate_tts_from_subtitles` | Synthétise la narration directement depuis les sous-titres du projet (`grouped` ou `individual` synchronisé par bloc). |

---

## 6. Skills de direction artistique et audit visuel automatique

Les agents MCP disposent des **107 skills visuels intégrés** (9 styles Phares Storia + 98 styles cinéma Lemo-Opuscar sur 15 catégories, documentation CC BY-NC 4.0) :

- **`list_animation_styles({ collection, category, query, compact })`** — filtre par `collection` (`"all"`, `"storia"` ou `"opuscar"`), catégorie ou texte (`compact` actif par défaut pour `"all"` / `"opuscar"`).
- **`get_style_direction_guide({ styleId, filename })`** — renvoie le `SKILL.md` / `STYLE.md` complet (avec adaptateur natif Storia Studio) ou les guides globaux (`opuscar-director.md`, `opuscar-technique.md`, `opuscar-credits.md`).
- **Règles d'audit visuel (`audit.ts`) :** signale `text_shifted_by_camera_parallax`, `repetitive_procedural_prop`, `solo_host_monotony` et `flat_framing_variety`.
- **Polices disponibles :** `GET /api/fonts` retourne les polices OFL incluses ainsi que toutes les polices importées/téléchargées depuis **Paramètres › Polices**.

---

## 7. Frontières de sécurité Zero-Trust

- **Coffre de secrets chiffré (`AES-256-GCM`) :** les clés API TTS, jetons de tunnel, clés API Publer/Buffer/Metricool et jetons OAuth2 sociaux sont chiffrés sur disque à l'aide d'une clé locale de 256 bits (`~/.storia-studio/.vault.key`). Jamais exposés en clair via REST.
- **Isolement strict d'administration locale :** les mutations d'identifiants, de ponts, d'OAuth social, de tunnel, de bibliothèques, d'onboarding, de langue et de mise à jour exigent des requêtes directes depuis `127.0.0.1` sans en-têtes proxy ni MCP (`403 Forbidden` sinon).
- **Restriction disque sur HTTP `/mcp` :** les outils de lecture/écriture arbitraire du système de fichiers hôte sont désactivés via `/mcp` distant.
- **Anti-SSRF et Anti-XSS :** les téléchargements externes valident HTTPS + DNS à chaque redirection ; les téléchargements de polices gratuites se limitent à une liste blanche HTTPS de CDN de confiance avec contrôle manuel des redirections et *magic bytes* ; les SVG importés sont assainis et servis avec une politique CSP en bac à sable.

Consultez la **[Politique de sécurité](./security.md)** complète et le **[Centre d'aide et dépannage](./troubleshooting.md)**.

---

[← Architecture](./architecture.md) · [Suivant : Releases et mises à jour →](./releases-and-updates.md)
