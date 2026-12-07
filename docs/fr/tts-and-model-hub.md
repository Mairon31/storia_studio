# Suite TTS & Hub de Modèles (BETA)

Storia Studio intègre une **suite de synthèse vocale (TTS) à 12 fournisseurs** ainsi qu'un **Hub de Modèles TTS (BETA)** sensible au matériel permettant d'utiliser des voix neuronales gratuites, de télécharger et tester localement des modèles Hugging Face et de gérer vos runtimes Python directement depuis l'interface.

---

## 1. Les 12 fournisseurs TTS pris en charge

![Panneau Voix TTS dans l'éditeur](../assets/screenshots/tts-studio-panel.png)
*Panneau **Voix TTS** avec 12 moteurs, **Edge-TTS** (`315` voix neuronales gratuites), mode texte/sous-titres et réglages de vitesse et hauteur (`Hz`).*

Ouvrez l'onglet **Voix TTS** dans la barre latérale gauche de l'Éditeur (ou définissez vos réglages par défaut dans **Paramètres › Paramètres TTS**) :

| Fournisseur | Mode | Clé API | Points forts |
|---|---|---|---|
| **Windows TTS (`windows_sapi`)** | Local / Hors ligne | Non | Voix intégrées Windows `System.Speech` instantanées (`0 €`). |
| **macOS Natif (`macos_say`)** | Local / Hors ligne | Non | Voix natives Apple `AVSpeech` / `say` (`0 €`). |
| **Edge-TTS (`edge_tts`)** | Cloud Neural | Non | Plus de 300 voix neuronales gratuites Microsoft Edge (`fr-FR`, `fr-CA`, `en-US`, `es-MX`, `pt-BR`, etc.) avec contrôles de `Vitesse` et `Hauteur / Pitch (Hz)`. |
| **Hugging Face TTS Hub (`huggingface`)** `BETA` | Local / Cloud | Optionnelle | Exécutez localement des modèles Hugging Face téléchargés (`Kokoro-82M`, `MMS-TTS`, `Qwen3-TTS`, `Chatterbox`, `Parler-TTS`, `Bark`, `SpeechT5`, `Dia`, `CSM`, `Orpheus`) ou utilisez l'API d'inférence HF en secours. |
| **Google Gemini TTS (`gemini_tts`)** | Cloud | Oui | Modèles Gemini 2.5 Flash/Pro & 3.1 Flash TTS avec 30 voix expressives et **Direction de style / émotion** en langage naturel (`stylePrompt`). |
| **Google Cloud TTS (`google_cloud_tts`)** | Cloud | Oui | Voix Chirp 3 HD, Studio et Neural2 avec contrôle de `Pitch (st)` et de vitesse. |
| **Piper ONNX (`piper`)** | Local / Hors ligne | Non | Voix ONNX légères et ultra-rapides (`~63 Mo`) pour synthèse sur CPU. |
| **Kokoro-82M (`kokoro`)** | Local / Hors ligne | Non | Moteur neuronal ONNX de 82M paramètres (`~335 Mo`) avec voix multilingues (`FR`, `EN`, `ES`, `PT`, `JA`). |
| **ElevenLabs (`elevenlabs`)** | Cloud | Oui | Multilingual v2, Flash v2.5, Turbo v2.5 et Eleven v3 avec curseurs de `Stabilité`, `Similarité` et `Style`. |
| **VoiceStudio (`voicestudio`)** | Auto-hébergé | Optionnelle | Intégration avec le serveur local `debpalash/VoiceStudio` (`http://localhost:8000`). |
| **OpenAI / Compatible (`openai`)** | Cloud / Local | Optionnelle | `gpt-4o-mini-tts`, `tts-1` ou tout point de terminaison local compatible `/v1/audio/speech`. |
| **API HTTP Personnalisée (`custom_api`)** | Cloud / Auto-hébergé | Optionnelle | Connectez Cartesia, Fish Audio, MiniMax ou votre propre serveur HTTP via un modèle JSON. |

> **Sélecteur filtré aux modèles installés pour Hugging Face :** Lorsque **HF Hub** est sélectionné dans le panneau **Voix TTS** de l'Éditeur, la liste affiche **uniquement les modèles déjà installés sur disque**, évitant tout téléchargement accidentel de plusieurs gigaoctets pendant le montage.

---

## 2. Hub de Modèles TTS (BETA)

![TTS Model Hub BETA et diagnostic matériel](../assets/screenshots/tts-model-hub.png)
*Diagnostic en direct GPU/VRAM, RAM/CPU, stockage, FFmpeg/eSpeak et Python/PyTorch avec scores de compatibilité (`Optimal`, `Compatible`, `Tight`).*

Ouvrez **Paramètres › Hub de Modèles TTS** (ou cliquez sur **Hub HF** dans le panneau **Voix TTS** de l'Éditeur) :

### Barre de diagnostic matériel et logiciel
En haut du Hub, Storia Studio analyse votre machine en temps réel :
- **GPU / VRAM :** détecte NVIDIA (`CUDA`), Apple Silicon (`MPS`) ou le mode CPU uniquement, ainsi que la VRAM totale et disponible.
- **RAM / CPU & Stockage :** affiche la mémoire système, les threads CPU, l'espace disque libre, `FFmpeg` et `eSpeak NG`.
- **Environnement Python :** détecte la version de Python, `PyTorch`, la disponibilité de `CUDA` et les paquets TTS installés.

### Score de compatibilité
Chaque modèle dans **Recommandés** et **Explorer HF** est évalué selon votre matériel et vos runtimes installés :
- **Optimal :** dépasse la VRAM/RAM recommandée et dispose de tous les runtimes prêts.
- **Compatible :** respecte les prérequis minimaux et fonctionne sans problème.
- **Juste :** fonctionne sur CPU ou avec une VRAM/RAM limitée (par exemple lorsque `PyTorch` est installé sans CUDA sur un GPU NVIDIA).
- **Incompatible :** dépasse la VRAM ou l'espace disque disponible, ou utilise un format C++ externe non pris en charge (comme les paquets `GGUF` sans fichier `config.json` Transformers à la racine).

### Onglets du Hub
1. **Recommandés :** catalogue sélectionné avec checkpoints vérifiés et filtres (*Tous*, *Compatibles avec mon PC*, *Espagnol*, *CPU / ONNX*, *Expressifs / Clonage*). Les fichiers `.pt`/`.bin` en double sont automatiquement ignorés lorsqu'un `.safetensors` existe, et les dépôts multi-variantes (comme `ResembleAI/chatterbox`) ne téléchargent que le checkpoint multilingue actif.
2. **Explorer HF `BETA` :** recherche en direct dans les dépôts `text-to-speech` de Hugging Face par mot-clé, langue et tri (*Les plus téléchargés*, *Tendances*, *Les plus populaires*, *Les plus récents*), plus installation directe par `auteur/modele-tts`.
3. **ONNX Rapide :** installateur en 1 clic et test audio direct pour les voix légères **Piper ONNX** et **Kokoro-82M ONNX**.
4. **Installés :** affiche la taille sur disque et le nombre de fichiers de chaque modèle Hugging Face installé, permet de tester l'audio avec une phrase personnalisée, de l'activer dans l'Éditeur (**Utiliser**) ou de le supprimer (**Supprimer**).
5. **Runtimes :** installation et suppression (**Installer** / **Supprimer**) en 1 clic de chaque moteur Python TTS (`edge-tts`, `piper-tts`, `kokoro-onnx`, `transformers`, `qwen-tts`, `chatterbox-tts`, `parler-tts`, `kittentts`, `f5-tts`) sans toucher aux bibliothèques partagées comme `torch` ou `numpy`.

---

## 3. Connecter Hugging Face (Optionnel / Modèles Gated)

![Paramètres — APIs et identifiants chiffrés AES-256-GCM](../assets/screenshots/settings-apis-vault.png)
*Configurez votre jeton Hugging Face et vos clés API TTS dans **Paramètres › APIs & identifiants**, chiffrés localement en `AES-256-GCM`.*

Les modèles publics (tels que `hexgrad/Kokoro-82M`, `facebook/mms-tts-spa`, `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice` et `ResembleAI/chatterbox`) fonctionnent **sans** jeton Hugging Face.

Pour télécharger des modèles **Gated** (comme `sesame/csm-1b` ou `canopylabs/orpheus-3b-0.1-ft`) :
1. Créez un jeton de lecture (**Read**) sur [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) et acceptez la licence du modèle sur sa page Hugging Face.
2. Dans **Paramètres › Hub de Modèles TTS**, cliquez sur **Connecter Hugging Face** (ou configurez-le dans **Paramètres › Clés API et Identifiants**).
3. Collez votre jeton `hf_...` et cliquez sur **Enregistrer et vérifier**. Storia Studio chiffre le jeton sur disque avec **`AES-256-GCM`** (`~/.storia-studio/.vault.key`).

---

## 4. Séparation entre Paramètres TTS et Hub de Modèles TTS

![Paramètres — Réglages TTS par défaut](../assets/screenshots/settings-tts-providers.png)
*Fournisseur par défaut, langue, vitesse, curseurs `Stability`, `Similarity`, `Expressiveness` et sous-titres Whisper dans **Paramètres › Paramètres TTS**.*

- **Paramètres › Paramètres TTS :** fournisseur TTS par défaut, langue par défaut, vitesse de lecture, curseurs d'expressivité (*Stabilité*, *Similarité*, *Style*) et génération automatique de sous-titres avec Whisper.
- **Paramètres › Hub de Modèles TTS `BETA` :** diagnostic matériel, jeton Hugging Face, téléchargement de modèles, tests audio et gestion des runtimes Python.

---

[← Guide rapide de l'éditeur](./editor-guide.md) · [Suivant : Architecture et moteur créatif →](./architecture.md)
