# Suite TTS y Hub de Modelos (BETA)

Storia Studio incluye una **suite de Texto a Voz (TTS) con 12 proveedores** y un **Hub de Modelos TTS (BETA)** con evaluación de hardware que te permite usar voces neuronales gratuitas, descargar y probar modelos TTS de Hugging Face en local y gestionar runtimes de Python directamente desde la interfaz.

---

## 1. Los 12 proveedores TTS disponibles

![Panel de voz TTS dentro del editor](../assets/screenshots/tts-studio-panel.png)
*Panel **Voz TTS** del editor con los 12 proveedores, **Edge-TTS** (`315` voces neuronales gratis), modo texto libre / subtítulos y controles de velocidad y tono (`Hz`).*

Abre la pestaña **Voz TTS** en la barra lateral izquierda del Editor (o define los valores predeterminados en **Ajustes › Ajustes de TTS**):

| Proveedor | Modo | API Key | Destacado |
|---|---|---|---|
| **Windows TTS (`windows_sapi`)** | Local / Offline | No | Voces integradas de Windows `System.Speech` al instante (`$0`). |
| **macOS Nativo (`macos_say`)** | Local / Offline | No | Voces nativas de Apple `AVSpeech` / `say` (`$0`). |
| **Edge-TTS (`edge_tts`)** | Nube Neural | No | Más de 300 voces neuronales gratuitas de Microsoft Edge (`es-MX`, `es-CR`, `es-ES`, `en-US`, `pt-BR`, `fr-FR`, etc.) con controles de `Velocidad` y `Tono / Pitch (Hz)`. |
| **Hugging Face TTS Hub (`huggingface`)** `BETA` | Local / Nube | Opcional | Ejecuta modelos descargados de Hugging Face en local (`Kokoro-82M`, `MMS-TTS`, `Qwen3-TTS`, `Chatterbox`, `Parler-TTS`, `Bark`, `SpeechT5`, `Dia`, `CSM`, `Orpheus`) o respaldo opcional vía HF Inference API. |
| **Google Gemini TTS (`gemini_tts`)** | Nube | Sí | Modelos Gemini 2.5 Flash/Pro y 3.1 Flash TTS con 30 voces expresivas y **Dirección de estilo / emoción** en lenguaje natural (`stylePrompt`). |
| **Google Cloud TTS (`google_cloud_tts`)** | Nube | Sí | Voces Chirp 3 HD, Studio y Neural2 con control de `Pitch (st)` y velocidad. |
| **Piper ONNX (`piper`)** | Local / Offline | No | Voces ONNX ligeras y ultrarrápidas (`~63 MB`) para síntesis en CPU. |
| **Kokoro-82M (`kokoro`)** | Local / Offline | No | Motor neuronal ONNX de 82M parámetros (`~335 MB`) con voces multilingües (`ES`, `EN`, `PT`, `FR`, `JA`). |
| **ElevenLabs (`elevenlabs`)** | Nube | Sí | Multilingual v2, Flash v2.5, Turbo v2.5 y Eleven v3 con deslizadores de `Estabilidad`, `Similitud` y `Estilo`. |
| **VoiceStudio (`voicestudio`)** | Autoalojado | Opcional | Integración con servidor local `debpalash/VoiceStudio` (`http://localhost:8000`). |
| **OpenAI / Compatible (`openai`)** | Nube / Local | Opcional | `gpt-4o-mini-tts`, `tts-1` o cualquier servidor local compatible con `/v1/audio/speech`. |
| **API HTTP Personalizada (`custom_api`)** | Nube / Autoalojado | Opcional | Conecta Cartesia, Fish Audio, MiniMax o tu propio servidor HTTP mediante plantilla JSON. |

> **Selector filtrado por modelos instalados en Hugging Face:** Al elegir **HF Hub** en el panel **Voz TTS** del Editor, el desplegable muestra **únicamente los modelos ya instalados en disco**, evitando descargas accidentales de varios gigabytes mientras editas.

---

## 2. Hub de Modelos TTS (BETA)

![TTS Model Hub BETA con diagnóstico de hardware](../assets/screenshots/tts-model-hub.png)
*El **TTS Model Hub (`BETA`)** muestra GPU/VRAM, RAM/CPU, almacenamiento, FFmpeg/eSpeak y Python/PyTorch junto a modelos de Hugging Face puntuados (`Optimal`, `Compatible`, `Tight`).*

Abre **Ajustes › Hub de Modelos TTS** (o haz clic en **Hub HF** dentro del panel **Voz TTS** del Editor):

### Barra de diagnóstico de hardware y software
En la parte superior del Hub, Storia Studio analiza tu equipo en tiempo real:
- **GPU / VRAM:** detecta NVIDIA (`CUDA`), Apple Silicon (`MPS`) o modo solo CPU, junto con la VRAM total y disponible.
- **RAM / CPU y Almacenamiento:** muestra memoria del sistema, hilos de CPU, espacio libre en disco, `FFmpeg` y `eSpeak NG`.
- **Entorno Python:** detecta la versión de Python, `PyTorch`, disponibilidad de `CUDA` y paquetes TTS instalados.

### Puntuación de compatibilidad
Cada modelo en **Recomendados** y **Explorar HF** se evalúa frente a tu hardware y runtimes instalados:
- **Óptimo:** supera la VRAM/RAM recomendada y cuenta con todos los runtimes listos.
- **Compatible:** cumple los requisitos mínimos y funciona sin problemas.
- **Ajustado:** se ejecuta en CPU o con VRAM/RAM justa (por ejemplo, si `PyTorch` está instalado sin CUDA en una GPU NVIDIA).
- **Incompatible:** excede la VRAM o el espacio en disco disponible, o utiliza un formato C++ externo no compatible (como paquetes `GGUF` sin `config.json` raíz de Transformers).

### Pestañas del Hub
1. **Recomendados:** catálogo curado con checkpoints verificados y filtros (*Todos*, *Compatibles con mi PC*, *Español*, *CPU / ONNX*, *Expresivos / Clonación*). Omite automáticamente archivos `.pt`/`.bin` duplicados cuando existen `.safetensors`, y en repositorios multivariante (como `ResembleAI/chatterbox`) descarga únicamente el checkpoint multilingüe activo.
2. **Explorar HF `BETA`:** búsqueda en vivo en repositorios `text-to-speech` de Hugging Face por palabra clave, idioma y orden (*Más descargados*, *Tendencia*, *Más populares*, *Más recientes*), más instalación directa por `autor/modelo-tts`.
3. **ONNX Rápido:** instalador en 1 clic y prueba de audio directa para voces ligeras **Piper ONNX** y **Kokoro-82M ONNX**.
4. **Instalados:** muestra el tamaño en disco y número de archivos de cada modelo de Hugging Face instalado, permite probar el audio con una frase personalizada, activarlo en el Editor (**Usar**) o eliminarlo (**Borrar**).
5. **Runtimes:** instalación y desinstalación (**Instalar** / **Borrar**) en 1 clic de cada motor Python TTS (`edge-tts`, `piper-tts`, `kokoro-onnx`, `transformers`, `qwen-tts`, `chatterbox-tts`, `parler-tts`, `kittentts`, `f5-tts`) sin eliminar paquetes compartidos como `torch` o `numpy`.

---

## 3. Conectar Hugging Face (Opcional / Modelos Gated)

![Ajustes — APIs y credenciales cifradas AES-256-GCM](../assets/screenshots/settings-apis-vault.png)
*Configura tu token de Hugging Face y las API keys de TTS en la nube en **Ajustes › APIs y credenciales**, cifradas en local con `AES-256-GCM`.*

Los modelos públicos (como `hexgrad/Kokoro-82M`, `facebook/mms-tts-spa`, `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice` y `ResembleAI/chatterbox`) funcionan **sin** token de Hugging Face.

Para descargar modelos **Gated** (como `sesame/csm-1b` o `canopylabs/orpheus-3b-0.1-ft`):
1. Crea un token de lectura (**Read**) en [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) y acepta la licencia del modelo en su página de Hugging Face.
2. En **Ajustes › Hub de Modelos TTS**, pulsa **Conectar Hugging Face** (o configúralo en **Ajustes › APIs y Credenciales**).
3. Pega tu token `hf_...` y haz clic en **Guardar y verificar**. Storia Studio cifra el token en disco con **`AES-256-GCM`** (`~/.storia-studio/.vault.key`).

---

## 4. Separación entre Ajustes de TTS y Hub de Modelos TTS

![Ajustes — Parámetros predeterminados de TTS](../assets/screenshots/settings-tts-providers.png)
*Proveedor predeterminado, idioma, velocidad, sliders de `Stability`, `Similarity`, `Expressiveness` y subtítulos Whisper automáticos en **Ajustes › Ajustes TTS**.*

- **Ajustes › Ajustes de TTS:** proveedor TTS predeterminado, idioma por defecto, velocidad de reproducción, parámetros de expresividad (*Estabilidad*, *Similitud*, *Estilo*) y generación automática de subtítulos con Whisper.
- **Ajustes › Hub de Modelos TTS `BETA`:** diagnóstico de hardware, token de Hugging Face, descarga de modelos, pruebas de audio y gestión de runtimes Python.

---

[← Guía rápida del editor](./editor-guide.md) · [Siguiente: Arquitectura y motor creativo →](./architecture.md)
