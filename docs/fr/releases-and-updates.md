# Releases, canaux et mises à jour automatiques

Storia Studio propose deux canaux officiels multiplateformes (Windows, macOS et Linux) compilés de manière transparente via GitHub Actions :

| Canal | Déclencheur | Manifeste | Idéal pour |
|---|---|---|---|
| **Stable** | Tags `v*` (ex. `v0.2.3`) | `latest-stable.json` | Stabilité en production quotidienne. |
| **Nightly** | Automatique à chaque `push` de code sur `master` | `latest-nightly.json` | Tester les dernières nouveautés dès leur intégration. |

## 1. Choisir un canal et mettre à jour dans l'application

![Paramètres — Canaux Stable et Nightly](../assets/screenshots/settings-updates.png)
*Basculez entre **Stable** (`v*`) et **Nightly** (chaque commit sur `master`) avec vérification SHA-256 dans **Paramètres › Mises à jour**.*

1. Ouvrez **Paramètres › Mises à jour** dans Storia Studio.
2. Choisissez **Stable (Recommandé)** ou **Nightly (Chaque commit sur master)**.
3. Laissez **Vérifier automatiquement au démarrage de Storia Studio** activé.

### Fonctionnement des mises à jour internes sur place

- Sur **Nightly**, Storia Studio compare le **commit SHA** installé avec `latest-nightly.json`.
- Sur **Stable**, il compare SemVer avec `latest-stable.json`.
- En cliquant sur **Mettre à jour et redémarrer** en mode Desktop :
  1. Télécharge l'archive compacte du runtime interne (`storia-runtime-*.tar.gz`) avec progression en direct.
  2. Vérifie sa somme de contrôle **SHA-256** (annulation automatique en cas d'écart).
  3. L'extrait en sécurité dans `<modelsDir>/runtime-releases/`, l'active dans `desktop-bootstrap.json` et conserve l'ancien runtime pour un retour arrière éventuel.
  4. Redémarre le serveur local et recharge la fenêtre sur la nouvelle version — sans lancer d'installateur système.

## 2. Éviter les builds Nightly superflus

`.github/workflows/release-nightly.yml` ignore automatiquement le build lorsque :
- Un commit modifie uniquement `*.md`, `docs/**`, `LICENSE*`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.github/workflows/ci.yml` ou `.github/workflows/pages.yml`.
- Le message du commit inclut `[skip nightly]` ou `[skip release]`.

Nightly met toujours à jour l'unique pré-version continue `nightly` (`make_latest: false`) et nettoie les anciens fichiers afin que Stable reste *Latest*.

## 3. Compiler les installateurs Desktop localement

Requiert **Rust stable (`rustup`)**, Node.js 22+ et pnpm 11 :

```bash
pnpm desktop:icons      # Régénérer les icônes natives (.png, .ico, .icns)
pnpm desktop:bundle     # Préparer le bundle minimal de production du runtime
pnpm desktop:dev        # Lancer l'application native Tauri v2 en mode dev
pnpm desktop:build      # Compiler les installateurs natifs + storia-launcher
pnpm desktop:launcher   # Compiler uniquement le lanceur CLI Rust
```

---

[← Référence technique MCP](./mcp-and-remote.md) · [Suivant : Politique de sécurité →](./security.md)
