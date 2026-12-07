# Suíte TTS e Hub de Modelos (BETA)

O Storia Studio inclui uma **suíte de Texto para Fala (TTS) com 12 provedores** e um **Hub de Modelos TTS (BETA)** com avaliação de hardware que permite usar vozes neurais gratuitas, baixar e testar modelos TTS do Hugging Face localmente e gerenciar runtimes Python diretamente pela interface.

---

## 1. Os 12 provedores TTS disponíveis

![Painel TTS no Editor](../assets/screenshots/tts-studio-panel.png)
*Painel **Voz TTS** com 12 provedores, **Edge-TTS** (`315` vozes neurais gratuitas), modo texto/legendas e controles de velocidade e tom (`Hz`).*

Abra a aba **Voz TTS** na barra lateral esquerda do Editor (ou configure os padrões em **Configurações › Ajustes de TTS**):

| Provedor | Modo | API Key | Destaques |
|---|---|---|---|
| **Windows TTS (`windows_sapi`)** | Local / Offline | Não | Vozes nativas do Windows `System.Speech` instantâneas (`$0`). |
| **macOS Nativo (`macos_say`)** | Local / Offline | Não | Vozes nativas da Apple `AVSpeech` / `say` (`$0`). |
| **Edge-TTS (`edge_tts`)** | Nuvem Neural | Não | Mais de 300 vozes neurais gratuitas do Microsoft Edge (`pt-BR`, `pt-PT`, `es-MX`, `en-US`, `fr-FR`, etc.) com controles de `Velocidade` e `Tom / Pitch (Hz)`. |
| **Hugging Face TTS Hub (`huggingface`)** `BETA` | Local / Nuvem | Opcional | Execute modelos baixados do Hugging Face localmente (`Kokoro-82M`, `MMS-TTS`, `Qwen3-TTS`, `Chatterbox`, `Parler-TTS`, `Bark`, `SpeechT5`, `Dia`, `CSM`, `Orpheus`) ou use HF Inference API como reserva. |
| **Google Gemini TTS (`gemini_tts`)** | Nuvem | Sim | Modelos Gemini 2.5 Flash/Pro e 3.1 Flash TTS com 30 vozes expressivas e **Direção de estilo / emoção** em linguagem natural (`stylePrompt`). |
| **Google Cloud TTS (`google_cloud_tts`)** | Nuvem | Sim | Vozes Chirp 3 HD, Studio e Neural2 com controle de `Pitch (st)` e velocidade. |
| **Piper ONNX (`piper`)** | Local / Offline | Não | Vozes ONNX leves e ultrarrápidas (`~63 MB`) para síntese em CPU. |
| **Kokoro-82M (`kokoro`)** | Local / Offline | Não | Motor neural ONNX de 82M parâmetros (`~335 MB`) com vozes multilíngues (`PT`, `ES`, `EN`, `FR`, `JA`). |
| **ElevenLabs (`elevenlabs`)** | Nuvem | Sim | Multilingual v2, Flash v2.5, Turbo v2.5 e Eleven v3 com controles deslizantes de `Estabilidade`, `Similaridade` e `Estilo`. |
| **VoiceStudio (`voicestudio`)** | Auto-hospedado | Opcional | Integração com servidor local `debpalash/VoiceStudio` (`http://localhost:8000`). |
| **OpenAI / Compatível (`openai`)** | Nuvem / Local | Opcional | `gpt-4o-mini-tts`, `tts-1` ou qualquer servidor local compatível com `/v1/audio/speech`. |
| **API HTTP Personalizada (`custom_api`)** | Nuvem / Auto-hospedado | Opcional | Conecte Cartesia, Fish Audio, MiniMax ou seu próprio servidor HTTP usando um modelo de corpo JSON. |

> **Seletor filtrado por modelos instalados no Hugging Face:** Ao selecionar **HF Hub** no painel **Voz TTS** do Editor, o menu exibe **apenas os modelos já instalados em disco**, evitando downloads acidentais de vários gigabytes durante a edição.

---

## 2. Hub de Modelos TTS (BETA)

![TTS Model Hub BETA com diagnóstico de hardware](../assets/screenshots/tts-model-hub.png)
*Diagnóstico em tempo real de GPU/VRAM, RAM/CPU, disco, FFmpeg/eSpeak e Python/PyTorch com pontuação de compatibilidade (`Optimal`, `Compatible`, `Tight`).*

Abra **Configurações › Hub de Modelos TTS** (ou clique em **Hub HF** dentro do painel **Voz TTS** do Editor):

### Barra de diagnóstico de hardware e software
No topo do Hub, o Storia Studio analisa sua máquina em tempo real:
- **GPU / VRAM:** detecta NVIDIA (`CUDA`), Apple Silicon (`MPS`) ou modo apenas CPU, junto com a VRAM total e disponível.
- **RAM / CPU e Armazenamento:** exibe memória do sistema, threads de CPU, espaço livre em disco, `FFmpeg` e `eSpeak NG`.
- **Ambiente Python:** detecta a versão do Python, `PyTorch`, disponibilidade de `CUDA` e pacotes TTS instalados.

### Pontuação de compatibilidade
Cada modelo em **Recomendados** e **Explorar HF** é avaliado em relação ao seu hardware e runtimes instalados:
- **Ótimo:** supera a VRAM/RAM recomendada e possui todos os runtimes prontos.
- **Compatível:** atende aos requisitos mínimos e funciona sem problemas.
- **Ajustado:** executa em CPU ou com VRAM/RAM justa (por exemplo, quando o `PyTorch` está instalado sem CUDA em uma GPU NVIDIA).
- **Incompatível:** excede a VRAM ou o espaço em disco disponível, ou usa um formato C++ externo incompatível (como pacotes `GGUF` sem `config.json` raiz do Transformers).

### Abas do Hub
1. **Recomendados:** catálogo curado com checkpoints verificados e filtros (*Todos*, *Compatíveis com meu PC*, *Espanhol*, *CPU / ONNX*, *Expressivos / Clonagem*). Arquivos `.pt`/`.bin` duplicados são ignorados automaticamente quando existem `.safetensors`, e repositórios multivariante (como `ResembleAI/chatterbox`) baixam apenas o checkpoint multilíngue ativo.
2. **Explorar HF `BETA`:** busca ao vivo nos repositórios `text-to-speech` do Hugging Face por palavra-chave, idioma e ordenação (*Mais baixados*, *Em alta*, *Mais curtidos*, *Mais recentes*), além de instalação direta por `autor/modelo-tts`.
3. **ONNX Rápido:** instalador em 1 clique e teste de áudio direto para vozes leves **Piper ONNX** e **Kokoro-82M ONNX**.
4. **Instalados:** exibe o tamanho em disco e quantidade de arquivos de cada modelo do Hugging Face instalado, permite testar o áudio com uma frase personalizada, ativá-lo no Editor (**Usar**) ou removê-lo (**Remover**).
5. **Runtimes:** instalação e desinstalação (**Instalar** / **Remover**) em 1 clique para cada motor Python TTS (`edge-tts`, `piper-tts`, `kokoro-onnx`, `transformers`, `qwen-tts`, `chatterbox-tts`, `parler-tts`, `kittentts`, `f5-tts`) sem remover pacotes compartilhados como `torch` ou `numpy`.

---

## 3. Conectando o Hugging Face (Opcional / Modelos Gated)

![Ajustes — APIs e credenciais criptografadas AES-256-GCM](../assets/screenshots/settings-apis-vault.png)
*Configure seu token Hugging Face e chaves TTS em **Ajustes › APIs e credenciais**, salvas localmente com `AES-256-GCM`.*

Modelos públicos (como `hexgrad/Kokoro-82M`, `facebook/mms-tts-spa`, `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice` e `ResembleAI/chatterbox`) funcionam **sem** token do Hugging Face.

Para baixar modelos **Gated** (como `sesame/csm-1b` ou `canopylabs/orpheus-3b-0.1-ft`):
1. Crie um token de leitura (**Read**) em [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens) e aceite a licença do modelo na página dele no Hugging Face.
2. Em **Configurações › Hub de Modelos TTS**, clique em **Conectar Hugging Face** (ou configure em **Configurações › APIs e Credenciais**).
3. Cole seu token `hf_...` e clique em **Salvar e verificar**. O Storia Studio criptografa o token em disco com **`AES-256-GCM`** (`~/.storia-studio/.vault.key`).

---

## 4. Separação entre Ajustes de TTS e Hub de Modelos TTS

![Ajustes — Parâmetros padrão de TTS](../assets/screenshots/settings-tts-providers.png)
*Provedor padrão, idioma, velocidade, controles de `Stability`, `Similarity`, `Expressiveness` e legendas Whisper em **Ajustes › Ajustes de TTS**.*

- **Configurações › Ajustes de TTS:** provedor TTS padrão, idioma padrão, velocidade de reprodução, controles de expressividade (*Estabilidade*, *Similaridade*, *Estilo*) e geração automática de legendas com Whisper.
- **Configurações › Hub de Modelos TTS `BETA`:** diagnóstico de hardware, token do Hugging Face, download de modelos, testes de áudio e gerenciamento de runtimes Python.

---

[← Guia rápido do editor](./editor-guide.md) · [Próximo: Arquitetura e motor criativo →](./architecture.md)
