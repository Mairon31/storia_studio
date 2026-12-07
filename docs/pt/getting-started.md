# Primeiros passos e instalação

## 1. Instalação Desktop (Recomendada)

Baixe o instalador nativo para o seu sistema operacional na aba **Releases** deste repositório no GitHub (canal **Estável** ou **Nightly**):

| Sistema operacional | Pacote recomendado |
|---|---|
| **Windows (`x64`)** | Instalador NSIS (`*-setup.exe`) |
| **macOS (`arm64` Apple Silicon / `x64` Intel)** | Imagem de disco (`*.dmg`) |
| **Linux (`x64`)** | `*.AppImage`, Debian/Ubuntu (`*.deb`) ou Fedora/RHEL (`*.rpm`) |

### Pré-requisitos do sistema

- **Node.js `>= 22.0.0`** — Executa o motor do servidor local do Storia Studio.
- **FFmpeg no `PATH`** — Necessário para exportar MP4, aplicar DSP de áudio (`denoise` / `-16 LUFS`), Auto Jump-Cut, Beat Grid e detectar durações exatas.
- **Playwright Chromium** — Usado para exportação 1:1 sem interface (*headless*) e `capture_frame`.
- **Python `3.10+`** *(opcional)* — Necessário apenas para transcrição offline com `faster-whisper` ou síntese de voz neural local (`piper` / `kokoro-onnx`).

> **Dica:** No macOS, o Storia Studio detecta automaticamente Homebrew (`/opt/homebrew/bin`, `/usr/local/bin`), `nvm`, `volta` e `fnm` mesmo ao ser aberto pelo Finder.

## 2. Assistente de Primeiro Início (Onboarding)

![Assistente de primeiro início em 6 etapas](../assets/screenshots/onboarding-wizard.png)
*Etapa 1 do assistente (Onboarding) com diagnóstico automático de CPU/RAM, FFmpeg, encoder GPU (`h264_nvenc`), Python, idioma, tema e formato padrão.*

![Ajustes — Interface e Idioma](../assets/screenshots/settings-interface.png)
*Altere idioma (`EN`, `ES`, `PT`, `FR`), tema escuro/claro, densidade, atalhos, zonas seguras e formas de onda em **Ajustes › Interface e idioma**.*

Na primeira execução, o Storia Studio abre um **Assistente Inicial** guiado de 6 etapas:

1. **Boas-vindas e Diagnóstico:** verifica CPU, RAM, FFmpeg, codificadores GPU por hardware (NVENC / VideoToolbox / VAAPI) e Python; permite escolher o **idioma** (`English`, `Español`, `Português`, `Français`), tema (escuro/claro) e proporção/resolução/FPS padrão.
2. **Pastas de Dados:** mantém os padrões nativos do sistema ou permite escolher pastas personalizadas para **Projetos**, **Modelos IA / Cache** e uma **Pasta de Assets Personalizada** opcional.
3. **Bibliotecas Gratuitas:** ativa fontes públicas sem API Key (`Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive`, `Game & Pixel Art Sprites`, `OpenMoji` e `Storia SVG Backgrounds`).
4. **Voz TTS e Whisper:** seleciona o provedor TTS padrão (**Windows SAPI**, **macOS Say**, **Piper**, **Kokoro**, **ElevenLabs**, **OpenAI**), tamanho do modelo Whisper e download em 1 clique de vozes offline.
5. **Rede Local, Túneis e MCP:** escolhe modo privado (`localhost`) ou Wi-Fi (`LAN`), instala `cloudflared` ou `ngrok` e configura a segurança Zero-Trust de `/mcp`.
6. **Resumo:** opcionalmente cria um projeto de demonstração inicial e salva as configurações em `onboarding.json` e `~/.storia-studio/desktop-bootstrap.json`.

> Você pode reabrir o assistente a qualquer momento em **Configurações › Sistema › Abrir assistente**.

## 3. Executando a partir do código-fonte (Desenvolvimento)

![Painel de projetos com capas WebGL2](../assets/screenshots/home-dashboard.png)
*Painel **Projetos** com capas WebGL2 automáticas e modelos rápidos `9:16`, `16:9` e `1:1`.*

```bash
# 1. Clonar o repositório
git clone <url-do-repositorio>
cd storia_studio

# 2. Instalar dependências do workspace (Node >= 22 e pnpm 11)
pnpm install

# 3. Compilar todos os pacotes do workspace
pnpm build

# 4. Executar diagnóstico do ambiente (Node, FFmpeg, codificadores GPU, Chromium)
pnpm doctor

# 5. (Opcional) Criar um projeto de demonstração
pnpm seed:demo

# 6. Iniciar o Studio Web (localhost:5173) e o servidor local (localhost:4310)
pnpm dev
```

### Comandos úteis do monorepo

```bash
# Verificação de tipos e suíte completa de testes
pnpm typecheck
pnpm test

# Exportar um projeto diretamente pelo terminal
pnpm export --project demo_episodum_paradox --resolution 1080p --fps 30 --encoder auto

# Executar o servidor MCP via stdio
pnpm start:mcp
```

## 4. Variáveis de ambiente (Opcionais)

| Variável | Padrão | Descrição |
|---|---|---|
| `STORIA_LANG` | `en` | Idioma padrão do servidor/desktop (`en`, `es`, `pt`, `fr`). |
| `STORIA_SERVER_HOST` | `127.0.0.1` | Interface de escuta (`0.0.0.0` para LAN). |
| `STORIA_SERVER_PORT` | `4310` | Porta local HTTP/WebSocket. |
| `STORIA_DATA_DIR` | Raiz do repo / AppData | Pasta gravável raiz para `projects/` e `models/`. |
| `STORIA_PROJECTS_DIR` | `<dataDir>/projects` | Projetos e arquivos MP4 exportados. |
| `STORIA_MODELS_DIR` | `<dataDir>/models` | Modelos TTS, cache de bibliotecas, áudios do usuário, binários de túnel e configuração. |
| `STORIA_VAULT_KEY_PATH` | `~/.storia-studio/.vault.key` | Chave mestra `AES-256-GCM` de 256 bits fora do repositório. |
| `STORIA_MCP_TOKEN` | *(gerado automaticamente)* | Token Bearer estático opcional para `/mcp`. |

---

[← Voltar ao início](./index.md) · [Próximo: Guia rápido do editor →](./editor-guide.md)
