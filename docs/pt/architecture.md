# Arquitetura e motor criativo

## 1. Estrutura do monorepo

| Pacote | Caminho | Responsabilidade |
|---|---|---|
| **`@storia/schema`** | `packages/schema` | Fonte única da verdade (`Zod` + TypeScript) para `project.json`, coordenadas normalizadas, keyframes, curvas de aceleração, 23 estilos de animação, 36 presets de legendas, operações atômicas, recibos de edição e **esquemas de domínio do Auto Publisher / Pontes** (`publisher.ts`). |
| **`@storia/renderer`** | `packages/renderer` | Motor determinístico **PixiJS v8 / WebGL2**, shaders GLSL de pós-processamento e Chroma Key, `styleEngine`, rigs 2D articulados, cenários procedurais, VFX e legendas karaokê palavra por palavra. |
| **`@storia/studio`** | `apps/studio` | Espaço de trabalho e editor web NLE em **React 19 + Vite** com interface multilíngue 100% `i18next` (`en`/`es`/`pt`/`fr`), Workspace Shell minimalista, Editor em tela cheia sem distrações, pré-visualizações automáticas de capa via WebGL2, **suíte Auto Publisher / Calendário / Campanhas / Análises / Contas**, editor SVG ao vivo e rota `/render` headless. |
| **`@storia/server`** | `apps/server` | Servidor local **Fastify v5** (REST + WebSockets), persistência atômica com snapshots `.history/`, **Suíte TTS de 12 provedores e Hub de Modelos Hugging Face com avaliação de hardware** (`tts.ts`, `ttsHub.ts`, `scripts/tts_local.py`), **motor Auto Publisher** (SQLite WAL `publisher.db`, cofre de credenciais `AES-256-GCM`, pontes **Publer / Buffer / Metricool**, **7 adaptadores OAuth 2.0 Nativos**, staging de mídia compatível com Range), provedor OAuth 2.1 + CIMD, Brand Kits, Community Packs, empacotamento `.storia`, atualizador Estável/Nightly e exportador Playwright → FFmpeg. |
| **`@storia/mcp`** | `apps/mcp` | Servidor **Model Context Protocol** (`stdio` e Streamable HTTP `/mcp`) com **90 ferramentas** para direção ao vivo, auditoria visual, `capture_frame`, **inspeção do Hub TTS e Hugging Face**, Brand Kits, miniaturas, exportação e **9 ferramentas de automação do Auto Publisher**. |
| **`@storia/desktop`** | `apps/desktop` | Aplicativo nativo em **Rust (Tauri v2)** com bandeja do sistema traduzida, supervisão de processos via Win32 Job Object, diálogos nativos do sistema operacional, instaladores multiplataforma e launcher CLI `storia-launcher`. |

---

## 2. Motor Multi-Estilo (28 estilos de animação completos)

![Galeria do motor multi-estilo WebGL2](../assets/screenshots/styles-customization.png)
*Seletor multi-estilo em tempo real (`3D Clay`, `Kurzgesagt`, `Anime Cel`, `Retro PSX 1998`, `Paper Cutout`, `Sci-Tech`, `HD-2D / 2.5D Diorama`).*

Ao alternar o estilo de animação do projeto, todo o quadro muda em tempo real: personagens, cenários procedurais, sprites, formas vetoriais, tipografia, legendas e shaders WebGL2.

### Família `Studio Pro` (5 estilos)
- **`c1_stylized_3d` (3D Clay & Toon Studio):** sombreamento volumétrico tipo argila, brilhos especulares, formas chanfradas e títulos extrudados.
- **`c2_kurzgesagt` (Kurzgesagt Science Vector):** geometria vetorial limpa sem contornos pretos, divisões luz/sombra 50/50 e cenários espaciais.
- **`c3_anime_cel` (Anime Cel-Shaded):** cel-shading em dois tons, olhos com brilho duplo, halo no cabelo e céus iluminados.
- **`c4_retro_psx` (Retro PSX 1998 3D):** renderização low-poly facetada, amostragem `nearest` forçada e shader CRT/PSX em 240p (dithering Bayer 4×4, sangramento NTSC e scanlines).
- **`c5_paper_cutout` (Paper Cutout Craft):** bordas brancas recortadas tipo adesivo em personagens, sprites, formas e textos com sombras em camadas e textura de papel.

### Famílias `Storia`, `Code Engine B1–B8` e `Model Engine A1–A8` (18 estilos)
Incluem **Storia Editorial**, **Pixel Theater 16-bit** (`b7_pixel_theater`), **Rubber Hose 1930s** (`a7`), **Amber Noir**, **Ghibli Sky**, **Greek Mythology** (`b8`), **Hand-Drawn**, **Retro TV**, **Thriller**, **Modern Pop** e as gramáticas Stickman A1–A8 / B1–B8.

---

## 3. Rigs, Legendas, Áudio e Exportação 1:1

![Inspetor de personagens articulados 2D](../assets/screenshots/editor-inspector-cast.png)
*Inspetor de rigs 2D com poses, expressões, keyframes, paralaxe e formas de onda na linha do tempo.*

![Configurações do motor WebGL2 e PixiJS](../assets/screenshots/settings-render.png)
*Parâmetros em **Ajustes › Renderização**: qualidade de preview, *Motion Blur*, obturador, limite de cache GPU, antialiasing e *Pixel Snap*.*

- **Personagens 2D articulados:** cinemática inversa (IK) em pernas e braços, 24 figurinos por papel, +26 penteados, poses, expressões, piscar/respiração orgânicos e sprites modulares.
- **Legendas, TTS e movimento:** 39 presets estilo CapCut/Reels e Explicativos, karaokê palavra por palavra, importação `.srt`/`.vtt`, transcrição offline com Whisper, **12 provedores TTS** (`Windows SAPI`, `macOS Say`, `Edge-TTS Neural`, `Hugging Face TTS Hub [BETA]`, `Google Gemini TTS`, `Google Cloud Chirp 3 HD`, `Piper ONNX`, `Kokoro-82M`, `ElevenLabs`, `VoiceStudio`, `OpenAI`, `API HTTP personalizada`) com pontuação de compatibilidade GPU/VRAM e gerenciamento de runtimes Python em 1 clique, 48 transições com SFX sintetizados e 66 efeitos temporais.
- **Bibliotecas gratuitas integradas (sem API Key):** `Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive Audio`, `Game & Pixel Art Sprites`, `OpenMoji` e `Storia SVG Backgrounds`, com atribuição automática em `credits.txt`.
- **Exportação 1:1 Playwright → FFmpeg:** renderização paralela multi-worker, *motion blur* sub-quadro, codificação GPU (`NVENC`, `VideoToolbox`, `VAAPI`/`QSV`) com fallback automático para CPU (`libx264`) e masterização em 2 passadas a **`-16 LUFS` (EBU R128)**.

---

## 4. Subsistema de Auto Publisher e distribuição social

Localizado em `apps/server/src/publisher/`, o motor do Auto Publisher roda localmente dentro do `@storia/server` sem depender de banco de dados na nuvem:

- **Persistência SQLite WAL (`publisher.db`):** armazena `accounts`, `bridge_integrations`, `oauth_app_configs`, `export_templates`, `metadata_templates`, `campaigns`, `scheduled_posts`, `queue_jobs`, `published_posts` e `analytics_snapshots` com `PRAGMA busy_timeout = 5000` e `PRAGMA foreign_keys = ON`.
- **Arquitetura dupla de publicação:**
  - **Pontes Multiplataforma (`bridgeService.ts`):** **Publer REST API v1** (upload binário direto de MP4 até 200 MB), **Buffer GraphQL API** e **Metricool REST API v2**.
  - **Adaptadores Nativos Modulares por Plataforma (`adapters/*.ts`):** **YouTube Shorts** (upload retomável + miniaturas personalizadas), **TikTok** (streaming multi-chunk de 10 MB), **Instagram Reels** (troca de token Meta de 60 dias + URL temporária com suporte a Range), **Facebook Reels** (tokens multi-Página + upload direto), **X Video**, **LinkedIn Video** e **Pinterest Video**.
- **Agendador, Campanhas e Analytics (`schedulerService.ts`, `metadataService.ts`, `analyticsService.ts`):** motor de horários de pico do Smart Scheduler, fila persistente com retentativas por *exponential backoff*, variações de metadados IA em 5 tons × 6 idiomas e KPIs ao vivo pós-publicação.

---

[← Guia rápido do editor](./editor-guide.md) · [Próximo: Referência técnica MCP →](./mcp-and-remote.md)
