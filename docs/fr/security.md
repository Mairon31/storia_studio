# Politique de sécurité

## Architecture et protections intégrées

![Coffre chiffré AES-256-GCM](../assets/screenshots/settings-apis-vault.png)
*Toutes les clés API et jetons sont chiffrés localement en `AES-256-GCM` et restreints aux requêtes loopback (`127.0.0.1`).*

![Sécurité réseau local et jeton Bearer MCP](../assets/screenshots/settings-network.png)
*Contrôles local/LAN, OAuth 2.1 + PKCE et rotation du jeton Bearer dans **Paramètres › Réseau local (LAN)**.*

Storia Studio est conçu comme une application **local-first** avec durcissement **Zero-Trust** pour le réseau local (LAN), les tunnels distants (`Cloudflare` / `ngrok`), les **comptes sociaux Auto Publisher** et les intégrations Model Context Protocol (MCP) :

- **Coffre de secrets chiffré (`AES-256-GCM`) :** les clés API TTS (**jetons Hugging Face**, **Google Gemini**, **Google Cloud TTS**, ElevenLabs, OpenAI, VoiceStudio, API HTTP personnalisée), les **clés API des bibliothèques médias (Pexels / Pixabay / Wallhaven)**, jetons de tunnel, codes d'accès distant, **clés API Publer / Buffer / Metricool** ainsi que les **Client Secrets, Access Tokens et Refresh Tokens OAuth 2.0 sociaux** sont chiffrés sur disque à l'aide d'une clé maîtresse locale de 256 bits stockée hors du dépôt (`~/.storia-studio/.vault.key`, permissions `0600`). Les secrets ne sont jamais stockés en clair dans `publisher.db` ni dans les fichiers de configuration JSON, ne sont jamais renvoyés en clair par REST et sont purgés des messages d'erreur et des journaux.
- **Isolement strict d'administration locale :** la gestion des identifiants, les **téléchargements et vérifications de jetons du Hub Hugging Face (`/api/tts/hf/*`) et la gestion des runtimes Python (`/api/tts/runtime/*`)**, les **clés API de bibliothèques médias (`/api/libraries/credentials`)**, la **configuration/synchronisation des ponts sociaux (`/api/publisher/bridges/*`)**, les **mutations d'applications/comptes OAuth sociaux (`/api/publisher/accounts/*`)**, le contrôle des tunnels, la révocation OAuth, la configuration des bibliothèques, l'onboarding, la persistance de la langue et le système de mise à jour exigent strictement une requête loopback directe (`127.0.0.1` / `localhost`) sans en-têtes proxy ni MCP (`401` / `403 Forbidden` sinon).
- **Staging média signé et éphémère :** lors de la publication via des API qui récupèrent la vidéo depuis une URL HTTPS (Instagram Reels natif, Buffer, Metricool), Storia Studio génère un jeton aléatoire éphémère à usage dédié (`/api/publisher/media-stage/:token.mp4`) limité exclusivement à cet artefact d'export précis (`Cache-Control: no-store`, `Accept-Ranges: bytes`). Les jetons expirent automatiquement une fois le téléversement terminé.
- **Porte Zero-Trust pour tunnels distants :** le trafic arrivant par tunnel public ou proxy inverse doit présenter un jeton **OAuth 2.1 + PKCE (`S256`)** valide, un jeton Bearer MCP ou un cookie de session mobile signé **`HttpOnly; SameSite=Lax; Secure`** émis via `/auth/remote?code=...`. La rotation du lien mobile révoque immédiatement toutes les sessions mobiles actives.
- **Restriction disque sur MCP distant :** via Streamable HTTP (`/mcp`), les outils de lecture/écriture arbitraire du système de fichiers hôte (`import_local_asset`, `replace_project_asset(local_file)`, `capture_frame(saveToPath)`) sont désactivés. Même en mode `stdio` local, les chemins d'identifiants sensibles (`.vault.key`, `.ssh`, `.aws`, `.gnupg`, `.env`, etc.) sont bloqués.
- **Protection Anti-SSRF :** les aperçus de bibliothèques distantes, importations et requêtes CIMD imposent des URL HTTPS uniquement, bloquent les cibles DNS loopback/RFC1918/link-local/métadonnées cloud et revalident chaque redirection. Les téléchargements depuis les bibliothèques de polices gratuites (`/api/fonts/library/*`) restreignent en plus le trafic à une liste blanche explicite d'hôtes HTTPS de confiance (`api.fontsource.org`, `cdn.jsdelivr.net`, `fonts.googleapis.com`, `fonts.gstatic.com`, `api.fontshare.com`, `cdn.fontshare.com`) avec validation manuelle de chaque redirection.
- **Protection Anti-XSS et téléversements sécurisés :** les SVG importés sont assainis (`<script>`, `<foreignObject>`, `on*`, `javascript:`), servis avec `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox` ; les fichiers de police importés et téléchargés (`.ttf`, `.otf`, `.woff2`, `.woff`, max `15 Mo`) subissent une validation stricte des **magic bytes**, une sanitisation des noms (aucun *path traversal*) et `X-Content-Type-Options: nosniff` ; les fichiers exécutables/HTML sont rejetés.
- **Intégrité des mises à jour (SHA-256) :** chaque archive runtime ou installateur téléchargé est vérifié cryptographiquement par rapport à son empreinte **SHA-256** publiée avant extraction ou exécution.

## Signaler une vulnérabilité

Si vous découvrez une vulnérabilité de sécurité, **n'ouvrez pas** d'issue publique contenant des détails d'exploitation. Contactez le mainteneur du dépôt en privé via GitHub Security Advisories en indiquant :

1. Le point d'accès, l'outil MCP ou le fichier concerné.
2. Les étapes minimales de reproduction ou une preuve de concept.
3. L'impact estimé et la correction suggérée (si connue).
