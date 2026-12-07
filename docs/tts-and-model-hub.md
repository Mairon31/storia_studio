# TTS Suite & Model Hub (BETA)

Storia Studio includes a **12-provider Text-to-Speech (TTS) suite** and a hardware-aware **TTS Model Hub (BETA)** that lets you run free neural voices, download and test Hugging Face TTS models locally, and manage Python runtimes directly from the UI.

---

## 1. All 12 Supported TTS Providers

Open the **TTS Voice** tab in the Editor left sidebar (or configure defaults in **Settings › TTS Settings**):

| Provider | Mode | API Key | Highlights |
|---|---|---|---|
| **Windows TTS (`windows_sapi`)** | Local / Offline | No | Instant built-in Windows `System.Speech` voices (`$0`). |
| **macOS Native (`macos_say`)** | Local / Offline | No | Built-in Apple `AVSpeech` / `say` voices (`$0`). |
| **Edge-TTS (`edge_tts`)** | Cloud Neural | No | 300+ free Microsoft Edge neural voices (`es-MX`, `es-CR`, `es-ES`, `en-US`, `pt-BR`, `fr-FR`, etc.) with `Speed` and `Pitch (Hz)` controls. |
| **Hugging Face TTS Hub (`huggingface`)** `BETA` | Local / Cloud | Optional | Run downloaded Hugging Face models locally (`Kokoro-82M`, `MMS-TTS`, `Qwen3-TTS`, `Chatterbox`, `Parler-TTS`, `Bark`, `SpeechT5`, `Dia`, `CSM`, `Orpheus`) or use HF Inference API fallback. |
| **Google Gemini TTS (`gemini_tts`)** | Cloud | Yes | Gemini 2.5 Flash/Pro & 3.1 Flash TTS with 30 expressive voices and natural-language **Style / Emotion Direction** (`stylePrompt`). |
| **Google Cloud TTS (`google_cloud_tts`)** | Cloud | Yes | Chirp 3 HD, Studio, and Neural2 voices with `Pitch (st)` and speed control. |
| **Piper ONNX (`piper`)** | Local / Offline | No | Ultra-fast lightweight ONNX voices (`~63 MB`) for CPU synthesis. |
| **Kokoro-82M (`kokoro`)** | Local / Offline | No | 82M-parameter ONNX neural engine (`~335 MB`) with multi-language voices (`ES`, `EN`, `PT`, `FR`, `JA`). |
| **ElevenLabs (`elevenlabs`)** | Cloud | Yes | Multilingual v2, Flash v2.5, Turbo v2.5, and Eleven v3 with `Stability`, `Similarity`, and `Style` sliders. |
| **VoiceStudio (`voicestudio`)** | Self-Hosted | Optional | Local `debpalash/VoiceStudio` server integration (`http://localhost:8000`). |
| **OpenAI / Compatible (`openai`)** | Cloud / Local | Optional | `gpt-4o-mini-tts`, `tts-1`, or any OpenAI-compatible `/v1/audio/speech` endpoint. |
| **Custom HTTP API (`custom_api`)** | Cloud / Self-Hosted | Optional | Connect Cartesia, Fish Audio, MiniMax, or your own HTTP endpoint using a JSON body template. |

> **Installed-only voice selector for Hugging Face:** When **HF Hub** is selected in the Editor's **TTS Voice** panel, the voice dropdown lists **only models already installed on disk** so you never trigger accidental multi-gigabyte downloads while editing.

![In-Editor Text-to-Speech Studio panel with 12 providers and Edge-TTS voices](./assets/screenshots/tts-studio-panel.png)
*The Editor's **TTS Voice** panel with all 12 provider tabs, **Edge-TTS** (`315` free neural voices loaded), Free text / Subtitles mode switch, language selector, and `Speed` / `Pitch (Hz)` sliders.*

---

## 2. TTS Model Hub (BETA)

Open **Settings › TTS Model Hub** (or click **HF Hub** inside the Editor's **TTS Voice** panel):

![TTS Model Hub BETA showing hardware diagnostics and curated Hugging Face models](./assets/screenshots/tts-model-hub.png)
*The **TTS Model Hub (`BETA`)** displays real-time GPU/VRAM, RAM/CPU, storage, FFmpeg/eSpeak, and Python/PyTorch diagnostics alongside hardware-scored Hugging Face models (`Optimal`, `Compatible`, `Tight`).*

### Hardware & Software Diagnostics Bar
At the top of the Hub, Storia Studio inspects your machine in real time:
- **GPU / VRAM:** detects NVIDIA (`CUDA`), Apple Silicon (`MPS`), or CPU-only mode, along with total and free VRAM.
- **RAM / CPU & Storage:** shows system memory, CPU threads, free disk space, `FFmpeg`, and `eSpeak NG`.
- **Python Environment:** detects Python version, `PyTorch`, `CUDA` availability, and installed TTS packages.

### Compatibility Scoring
Every model in **Recommended** and **Explore HF** is scored against your hardware and installed runtimes:
- **Optimal (`Óptimo`):** exceeds recommended VRAM/RAM and has all required runtimes ready.
- **Compatible:** meets minimum requirements and runs cleanly.
- **Tight (`Ajustado`):** runs on CPU or with tight VRAM/RAM (for example, when `PyTorch` is installed without CUDA on an NVIDIA GPU).
- **Incompatible:** exceeds available VRAM/disk or uses an unsupported external C++ bundle format (such as `GGUF` repositories without a root Transformers `config.json`).

### Hub Tabs
1. **Recommended:** curated models with verified checkpoints and filters (*All*, *Compatible with my PC*, *Spanish*, *CPU / ONNX*, *Expressive / Cloning*). Duplicate `.pt`/`.bin` weight files are automatically skipped when `.safetensors` exist, and multi-variant repositories (such as `ResembleAI/chatterbox`) download only the active multilingual checkpoint.
2. **Explore HF `BETA`:** live search across Hugging Face `text-to-speech` repositories by keyword, language, and sort order (`Most downloaded`, `Trending`, `Most liked`, `Recently updated`), plus direct install by `author/model-id`.
3. **Fast ONNX:** 1-click installer and audio tester for lightweight **Piper ONNX** and **Kokoro-82M ONNX** voices.
4. **Installed:** view disk size and file count for every locally installed Hugging Face model, test audio inline with a custom phrase, activate it in the Editor (**Use**), or delete it (**Remove**).
5. **Runtimes:** 1-click **Install** and **Remove** for individual Python TTS runtimes (`edge-tts`, `piper-tts`, `kokoro-onnx`, `transformers`, `qwen-tts`, `chatterbox-tts`, `parler-tts`, `kittentts`, `f5-tts`) without removing shared packages like `torch` or `numpy`.

---

## 3. Connecting Hugging Face (Optional / Gated Models)

Public models (such as `hexgrad/Kokoro-82M`, `facebook/mms-tts-spa`, `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice`, and `ResembleAI/chatterbox`) work **without** a Hugging Face token.

To download **Gated** models (such as `sesame/csm-1b` or `canopylabs/orpheus-3b-0.1-ft`):
1. Create a **Read** token at [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) and accept the model's license on its Hugging Face page.
2. In **Settings › TTS Model Hub**, click **Connect Hugging Face** (or configure it in **Settings › APIs & Credentials**).
3. Paste your `hf_...` token and click **Save & Verify**. Storia Studio encrypts the token on disk with **`AES-256-GCM`** (`~/.storia-studio/.vault.key`).

![Settings — Provider APIs and Credentials encrypted with AES-256-GCM](./assets/screenshots/settings-apis-vault.png)
*Configure your Hugging Face Read token and cloud TTS API keys (Gemini, Google Cloud Chirp 3 HD, ElevenLabs, OpenAI/compatible, Custom HTTP) inside **Settings › APIs & Credentials** — all stored encrypted in the local `AES-256-GCM` vault.*

---

## 4. Separating TTS Settings vs. TTS Model Hub

- **Settings › TTS Settings:** default TTS provider, default language, playback speed, expressiveness sliders (`Stability`, `Similarity`, `Style`), and automatic Whisper subtitle generation.
- **Settings › TTS Model Hub `BETA`:** hardware diagnostics, Hugging Face token, model downloads, inline audio testing, and Python runtime management.

![Settings — Default Text-to-Speech parameters](./assets/screenshots/settings-tts-providers.png)
*Default provider, language, speed, `Stability`, `Similarity`, `Expressiveness` sliders, and automatic Whisper-synced subtitles toggle in **Settings › TTS Settings**.*

---

[← Editor Quick Guide](./editor-guide.md) · [Next: Architecture & Creative Engine →](./architecture.md)
