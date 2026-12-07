# Centre d'aide, FAQ et dépannage

Vous rencontrez un problème avec **Cloudflare Tunnel (`502 Bad Gateway`)**, les **URL ngrok**, les **connexions sociales OAuth 2.0**, les **envois Instagram/Buffer/Metricool**, les **exports FFmpeg**, les **couvertures de projet** ou les **connexions IA MCP** ? Retrouvez ci-dessous la cause exacte et la solution pas à pas.

::: tip Commande de diagnostic rapide
Si vous lancez Storia Studio depuis les sources (ou souhaitez une vérification complète de Node.js, FFmpeg, des encodeurs GPU et de Playwright Chromium), exécutez :
```bash
pnpm doctor
```
:::

---

## 1. Dépannage Cloudflare Tunnel et ngrok

![Référence de la Service URL HTTP Cloudflare Tunnel](../assets/screenshots/settings-remote-tunnel.png)
*Copiez la **Service URL** HTTP exacte affichée dans **Paramètres › Distant (Tunnel)** (par défaut `127.0.0.1:4310`) dans Cloudflare Zero Trust pour éviter `502 Bad Gateway`.*

### Erreur : le Cloudflare Tunnel persistant affiche `502 Bad Gateway`

**Symptôme :** Storia Studio indique que le tunnel Cloudflare est **Connecté**, les journaux du tunnel affichent `Registered tunnel connection`, mais l'ouverture de votre domaine personnalisé (par ex. `https://sta.miraku.app`) renvoie **HTTP 502 Bad Gateway**.

**Cause racine :** dans le **Cloudflare Zero Trust Dashboard**, le paramètre **Public Hostname → Service URL** du tunnel pointe vers le mauvais protocole ou le mauvais port — le plus souvent :
- `https://localhost:5173` *(mauvais protocole `https://` ET port de développement Vite au lieu du serveur Storia !)*
- `https://127.0.0.1:4310` *(le serveur local de Storia parle en `HTTP` local simple, pas en `HTTPS` — c'est Cloudflare qui gère la terminaison TLS pour vous !)*

**Solution pas à pas :**
1. Ouvrez **Paramètres → Distant (Tunnel)** dans Storia Studio et sélectionnez **Cloudflare Tunnel → URL persistante (Jeton Zero Trust)**.
2. Copiez la **Service URL** exacte affichée par Storia Studio — par défaut :
   ```text
   http://127.0.0.1:4310
   ```
   *(Si vous avez personnalisé `STORIA_SERVER_PORT`, utilisez exactement ce port avec `http://`.)*
3. Ouvrez le [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/) → **Networks → Tunnels** → sélectionnez votre tunnel → **Configure → Public Hostname**.
4. Modifiez votre route de nom d'hôte et définissez :
   - **Service Type :** `HTTP` *(PAS `HTTPS` !)*
   - **URL :** `127.0.0.1:4310`
5. Cliquez sur **Save hostname**. Les modifications se propagent en ~5 secondes et le moniteur de tunnel intégré de Storia Studio efface automatiquement l'avertissement de mauvaise route.

::: info Détection intégrée des erreurs 502
Storia Studio analyse activement les journaux de configuration ingress de Cloudflare en direct (`Updated to new configuration`) et affiche un **Avertissement de route** automatique dans **Paramètres → Distant (Tunnel)** dès que la Service URL de votre tableau de bord Cloudflare ne correspond pas à l'hôte et au port HTTP locaux de Storia.
:::

---

### Erreur : ngrok renvoie une URL de tunnel incorrecte ou obsolète

**Symptôme :** le démarrage de ngrok affiche une ancienne URL ou ne correspond pas au point de terminaison HTTPS actif.

**Solution :**
1. Storia Studio interroge l'API d'inspection locale en direct de ngrok (`http://127.0.0.1:4040/api/tunnels`) et associe le tunnel HTTPS exact qui redirige vers le port actif de Storia.
2. Vérifiez qu'aucun ancien processus `ngrok` orphelin ne tourne sur le port `4040` depuis un autre terminal ou une autre application.
3. Si vous disposez d'un domaine statique gratuit ngrok (`votre-nom.ngrok-free.app`), saisissez-le dans **Paramètres → Distant (Tunnel) → ngrok → Domaine statique**.
4. **Vous utilisez ChatGPT Web ou Claude Web ?** Préférez **Cloudflare Tunnel** aux domaines gratuits `*.ngrok-free.*`, car l'offre gratuite de ngrok injecte une page interstitielle HTML d'avertissement qui bloque la découverte des métadonnées OAuth 2.1 dans les connecteurs IA web.

---

### Erreur : `401 Unauthorized` ou `403 Forbidden` lors de l'enregistrement de clés API ou de paramètres de tunnel

**Symptôme :** tenter d'enregistrer une clé API Publer/Buffer/Metricool, configurer une app OAuth, modifier les paramètres de langue ou démarrer/arrêter un tunnel échoue avec `401` ou `403`.

**Cause :** **Isolement strict d'administration locale Zero-Trust.** Les modifications d'administration sensibles sont strictement bloquées lors d'un accès par tunnel distant (`*.trycloudflare.com`, domaine Cloudflare personnalisé ou `ngrok`), même avec un Bearer token valide ou un cookie de session mobile.

**Solution :** effectuez les modifications d'identifiants, d'OAuth et de tunnel directement sur l'ordinateur hôte via :
- L'**application Desktop Storia Studio**, OU
- `http://127.0.0.1:4310` / `http://localhost:5173` sur la machine locale.

---

## 2. Erreurs de publication sociale et OAuth 2.0

### Erreur : *« This platform/bridge requires an active public HTTPS tunnel »*

**Concerne :** **Instagram Reels natif**, **Buffer GraphQL API** et **Metricool API**.

**Cause :** ces API n'acceptent pas de chemins de fichiers locaux bruts ; leurs serveurs cloud doivent télécharger le MP4 depuis une URL HTTPS publiquement accessible.

**Deux façons de corriger :**
1. **Option 1 (La plus rapide — Continuer avec Buffer / Metricool / IG natif) :** allez dans **Paramètres → Distant (Tunnel)**, démarrez un **Cloudflare Tunnel** (Quick Tunnel ou jeton persistant), puis cliquez sur **Réessayer** sur la tâche en échec dans **Publicateur → File d'attente**.
2. **Option 2 (Aucun tunnel requis) :** connectez **Publer API** dans **Comptes → Publer · Buffer · Metricool**. Publer téléverse votre MP4 directement en binaire multipart (`<= 200 Mo`) sans aucun tunnel.

---

### Erreur : Google / YouTube `Error 403: access_denied`

**Cause :** votre application OAuth Google Cloud est encore en statut *Testing* et votre adresse Gmail n'est pas listée comme testeur approuvé.

**Solution :**
1. Ouvrez [Google Cloud Console](https://console.cloud.google.com/) → **Google Auth Platform → Audience** (ou *OAuth consent screen*).
2. Sous **Test users**, ajoutez l'adresse Gmail exacte avec laquelle vous vous connectez.
3. Enregistrez puis cliquez de nouveau sur **Connecter avec OAuth** dans Storia Studio.

---

### Erreur : YouTube `quotaExceeded` (HTTP 403)

**Cause :** YouTube Data API v3 accorde `10 000` unités/jour aux nouveaux projets, et chaque envoi vidéo consomme `1 600` unités (~6 envois/jour).

**Solution :**
- Attendez la réinitialisation du quota à **00:00 heure du Pacifique (PT)**, OU
- Conservez la **Limite quotidienne de publications** de votre compte YouTube à `6` dans **Comptes** afin que les Campagnes répartissent les envois sans dépasser le quota, OU
- Soumettez une demande gratuite d'augmentation de quota dans Google Cloud Console → *YouTube Data API v3 → Quotas*.

---

### Erreur : OAuth `redirect_uri_mismatch`

**Cause :** la Redirect URI envoyée par Storia Studio ne correspond pas exactement, octet par octet, à la Redirect URI enregistrée dans Google / Meta / TikTok / X / LinkedIn / Pinterest.

**Solution :**
1. Ouvrez **Comptes → OAuth 2.0 Natif Direct** dans Storia Studio et cliquez sur **Copier la Redirect URI**.
2. Observez la différence exacte entre :
   - `http://localhost:5173/api/publisher/oauth/callback` *(mode dev Vite)*
   - `http://127.0.0.1:4310/api/publisher/oauth/callback` *(Desktop / serveur compilé)*
   - `https://<votre-domaine>/api/publisher/oauth/callback` *(Cloudflare Tunnel persistant)*
3. Collez cette chaîne **exacte** (sans barre oblique finale, bon protocole `http` vs `https`, bon port) dans votre portail développeur, enregistrez et réessayez.

---

### Erreur : Meta / Instagram *« No linked Instagram Business account found »*

**Cause :** l'API Graph officielle d'Instagram ne prend en charge que les comptes Instagram **Professionnels (Entreprise ou Créateur)** **liés à une Page Facebook**, et vous devez cocher à la fois la Page et le compte Instagram dans la boîte de dialogue de connexion Meta.

**Solution :**
1. Dans l'application mobile Instagram, passez en **Compte professionnel** (*Entreprise* ou *Créateur*).
2. Liez-le à une **Page Facebook** dont vous êtes propriétaire (*Page Facebook → Paramètres → Comptes liés → Instagram*).
3. Dans Storia Studio, cliquez de nouveau sur **Connecter avec OAuth** puis sur **Modifier les paramètres précédents** dans la fenêtre Meta pour vous assurer que **toutes les Pages et tous les comptes Instagram** sont cochés.

---

### Erreur : TikTok `unaudited_client_can_only_post_to_private_accounts`

**Cause :** TikTok restreint les applications développeurs non approuvées à la publication de vidéos privées (`SELF_ONLY`) tant que l'audit Content Posting API n'est pas validé.

**Solution :**
- Définissez la visibilité sur **Privé** pendant vos tests avec l'application TikTok Developer, OU
- Utilisez **Publer API** dans **Comptes → Publer · Buffer · Metricool** pour publier immédiatement des vidéos TikTok publiques sans attendre la validation de votre application TikTok.

---

### Erreur : un compte affiche `Expired` ou `Expiring soon`

**Solution :**
1. Ouvrez **Comptes** et cliquez sur **Valider / Actualiser** sur la carte du compte concerné.
2. Si le jeton de rafraîchissement lui-même a été révoqué (ou si un jeton Meta de 60 jours a expiré sans reconnexion), cliquez sur **Connecter avec OAuth** (pour le natif) ou **Synchroniser les chaînes** (pour Publer / Buffer / Metricool) afin de renouveler la session en toute transparence sans perdre vos publications planifiées.

---

## 3. Problèmes d'Éditeur, de couvertures de projet et d'export FFmpeg

![Paramètres d'encodeur FFmpeg GPU/CPU](../assets/screenshots/export-modal.png)
*Vérifiez l'encodeur détecté (`Auto (h264_nvenc)` ou basculez vers CPU `libx264`), les *workers* et `-16 LUFS` dans **Export vidéo (`Ctrl + E`)**.*

### Les cartes de projet affichent un emplacement vide au lieu d'un aperçu de couverture

**Pourquoi :** les projets créés avant l'ajout des aperçus de couverture (ou créés via MCP sans ouvrir l'Éditeur) n'ont pas encore de fichier `cover.png` enregistré.

**Solution :**
- Ouvrez le projet dans l'**Éditeur** — Storia Studio capture automatiquement une image de couverture WebGL2 nette en quelques secondes.
- Ou cliquez sur **Miniature / Couverture** dans la barre supérieure de l'Éditeur pour générer et personnaliser explicitement une couverture en `9:16`, `16:9` ou `1:1`.

---

### Échec de l'export FFmpeg ou erreurs d'encodeur GPU (`NVENC` / `VideoToolbox` / `VAAPI`)

**Solution :**
1. Vérifiez que FFmpeg est installé et présent dans votre `PATH` : exécutez `ffmpeg -version` dans un terminal.
2. Dans **Exporter MP4 (`Ctrl + E`)**, réglez **Encodeur** sur **Auto** (ou explicitement sur **CPU `libx264`** si votre pilote GPU est obsolète ou si vous êtes dans une machine virtuelle).
3. Si Playwright Chromium est manquant pour l'export 1:1 headless, exécutez :
   ```bash
   npx playwright install chromium
   ```

---

### L'audio importé ne se lit pas sur macOS (`.ogg`, `.opus`, `.aiff`, `.caf`)

Storia Studio détecte automatiquement les formats audio incompatibles avec WebKit et les transcode en `WAV 48 kHz stéréo` lors de l'import via FFmpeg. Si un ancien fichier ne se lit pas, vérifiez que `ffmpeg` est installé (`brew install ffmpeg`) et réimportez le clip dans l'onglet **Audio**.

---

## 4. Problèmes de connexion IA et MCP

![Vérification du jeton Bearer et du point /mcp](../assets/screenshots/settings-network.png)
*Vérifiez que `/mcp` est activé et copiez ou renouvelez votre jeton `storia_mcp_...` dans **Paramètres › Réseau local (LAN)**.*

### Le client IA renvoie `401 Unauthorized` sur `/mcp`

**Solution :**
1. Ouvrez **Paramètres → Réseau local (LAN)** et copiez le **Jeton de sécurité MCP** actuel (`storia_mcp_...`).
2. Vérifiez que l'en-tête de votre client utilise exactement ce format :
   ```text
   Authorization: Bearer storia_mcp_...
   ```
3. Si vous avez régénéré le jeton, mettez à jour la configuration de votre client IA (`claude mcp`, `opencode.json`, `mcp_config.json` ou `~/.codex/config.toml`) puis redémarrez le client.

---

### Un connecteur IA web (ChatGPT / Claude Web / Gemini) ne parvient pas à joindre `/mcp`

**Liste de vérification :**
1. **Activer le point de terminaison `/mcp` distant (Streamable HTTP)** est activé (**ON**) dans **Paramètres → Réseau local (LAN)**.
2. **Cloudflare Tunnel** est en cours d'exécution (**Running**) (évitez les domaines gratuits `*.ngrok-free.*` pour les connecteurs web).
3. Si vous utilisez un **Cloudflare Tunnel persistant**, vérifiez que la Service URL dans le tableau de bord Cloudflare est bien `http://127.0.0.1:4310` (voir la Section 1 ci-dessus).
4. Collez l'URL complète se terminant par **`/mcp`** (par ex. `https://sta.miraku.app/mcp`).

---

## 5. Problèmes avec la Suite TTS et le Hub de Modèles (BETA)

![Diagnostic matériel dans TTS Model Hub](../assets/screenshots/tts-model-hub.png)
*Contrôlez GPU/VRAM, version de `PyTorch` (`+cpu` vs CUDA), `FFmpeg`/`eSpeak` et badges de compatibilité dans **Paramètres › TTS Model Hub**.*

### Un dépôt est marqué *Incompatible* (`.gguf` ou sans `config.json` racine)

**Cause :** les dépôts conçus pour des moteurs C++ externes (tels que les paquets `.gguf` d'`audio.cpp` ou `tts.cpp`) ou les poids bruts sans fichier `config.json` Transformers à la racine ne peuvent pas être exécutés directement par le moteur Python local de Storia Studio.

**Solution :** installez des modèles depuis **Paramètres › Hub de Modèles TTS › Recommandés** (tels que `hexgrad/Kokoro-82M`, `facebook/mms-tts-spa`, `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice` ou `ResembleAI/chatterbox`) ou utilisez **ONNX Rapide** (`Piper` / `Kokoro-82M`).

---

### Un modèle neuronal affiche *Juste* malgré un GPU NVIDIA

**Cause :** votre environnement Python utilise `torch` compilé uniquement pour CPU (`torch ...+cpu`) au lieu d'une version CUDA, ce qui exécute les modèles PyTorch sur le CPU.

**Solution :**
- Installez une version de PyTorch avec support CUDA compatible avec votre pilote NVIDIA dans votre environnement Python, OU
- Utilisez les moteurs **ONNX** (**Kokoro-82M ONNX**, **Piper ONNX**) ou **Edge-TTS (`0 €`)**, qui synthétisent en quelques millisecondes sans nécessiter PyTorch CUDA.

---

### Un modèle Gated Hugging Face échoue avec `HTTP 401` / `403`

**Solution :**
1. Ouvrez la page du modèle sur Hugging Face et acceptez les conditions de sa licence.
2. Créez un jeton de lecture (**Read**) sur [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens).
3. Dans **Paramètres › Hub de Modèles TTS**, cliquez sur **Connecter Hugging Face**, collez votre jeton `hf_...` et cliquez sur **Enregistrer et vérifier**.

---

### Installer ou supprimer des runtimes Python TTS

Ouvrez **Paramètres › Hub de Modèles TTS › Runtimes** pour **Installer** ou **Supprimer** des moteurs individuels (`edge-tts`, `piper-tts`, `kokoro-onnx`, `transformers`, `qwen-tts`, `chatterbox-tts`, `parler-tts`, `kittentts`, `f5-tts`) en 1 clic sans affecter les bibliothèques partagées comme `torch` ou `numpy`. Consultez **[Suite TTS & Hub de Modèles](./tts-and-model-hub.md)**.

---

## 6. Langue, sauvegardes et récupération sécurisée

![Sélecteur de langue et de thème](../assets/screenshots/settings-interface.png)
*Basculez entre **English**, **Español**, **Português** et **Français** ou entre thème clair et sombre dans **Paramètres › Interface & langue**.*

### Changer de langue (prise en charge multilingue à 100 %)
Storia Studio est **traduit à 100 %** en **English (`en`)**, **Español (`es`)**, **Português (`pt`)** et **Français (`fr`)** — incluant l'interface de l'espace de travail, l'Éditeur, Auto Publisher, le Calendrier, l'Analytique, les Comptes, la barre d'état système Desktop et la Documentation. Changez de langue à tout moment depuis le **sélecteur de langue** dans la barre supérieure ou dans **Paramètres → Général**.

### Que sauvegarder avant de changer d'ordinateur
Sauvegardez ensemble ces trois emplacements :

| Élément | Emplacement par défaut | Rôle |
|---|---|---|
| **Projets et exports** | `<dataDir>/projects/` | Tous les fichiers `project.json`, assets, couvertures et MP4 exportés |
| **Base de données Publisher** | `<modelsDir>/config/publisher.db` | Comptes connectés, planning du calendrier, campagnes, file d'attente et analytique |
| **Clé maîtresse de chiffrement** | `~/.storia-studio/.vault.key` | **Requise** pour déchiffrer les clés API et jetons OAuth enregistrés dans `publisher.db` et `connectivity.json` |

::: danger Gardez `.vault.key` strictement privée et sauvegardée
- **Ne commitez et ne partagez jamais `~/.storia-studio/.vault.key`** — elle déchiffre vos clés API locales et vos jetons OAuth.
- Si vous copiez `publisher.db` sur une nouvelle machine **sans** `.vault.key`, les jetons précédemment enregistrés ne pourront pas être déchiffrés et vous devrez simplement ressaisir vos clés API / reconnecter vos comptes OAuth.
:::

---

## 7. Toujours besoin d'aide ?

- **Support communautaire (Discord) :** rejoignez notre serveur officiel sur [discord.gg/ahJM3hyFWr](https://discord.gg/ahJM3hyFWr) et partagez la sortie de `pnpm doctor` ainsi que toute ligne d'erreur provenant de **Paramètres → Distant (Tunnel)** ou **Publicateur → File d'attente**.
- **Signalement de bugs :** ouvrez une issue sur GitHub en précisant votre système d'exploitation, votre version de Storia Studio, les étapes de reproduction et des journaux nettoyés *(ne collez jamais de clés API ni `.vault.key` !)*.

---

[← Guide des comptes sociaux](./social-accounts-guide.md) · [Tutoriel IA (MCP) →](./mcp-tutorial.md)
