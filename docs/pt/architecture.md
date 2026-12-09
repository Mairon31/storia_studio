# Arquitetura e motor criativo

## 1. Estrutura do monorepo

| Pacote | Caminho | Responsabilidade |
|---|---|---|
| **`@storia/schema`** | `packages/schema` | Fonte única da verdade (`Zod` + TypeScript) para `project.json`, coordenadas normalizadas, helpers compartilhados de projeção câmera/tela (`TextLayerSchema.parallaxDepth` padrão `0`), keyframes, curvas de aceleração, **107 estilos de arte visual** (`styles.ts` + `opuscarStyles.ts`), 39 presets de legendas, operações atômicas, recibos de edição e **esquemas de domínio do Auto Publisher / Pontes** (`publisher.ts`). |
| **`@storia/renderer`** | `packages/renderer` | Motor determinístico **PixiJS v8 / WebGL2**, shaders GLSL de pós-processamento e Chroma Key, `styleEngine` (incluindo contorno em 8 direções para `c5_paper_cutout` e perfil sem grão + DOF para `c10_hybrid_2d3d`), rigs 2D articulados (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d`), cenários procedurais, VFX e legendas karaokê palavra por palavra. |
| **`@storia/studio`** | `apps/studio` | Espaço de trabalho e editor web NLE em **React 19 + Vite** com interface multilíngue 100% `i18next` (`en`/`es`/`pt`/`fr`), Workspace Shell minimalista com seção dedicada de **Estilos** (`StylesOverviewView.tsx`) e **Configurações › Fontes** (`FontsSettingsPanel.tsx` + registro reativo `FontFace` em `lib/fonts.ts`), Editor em tela cheia sem distrações, pré-visualizações automáticas de capa via WebGL2, **suíte Auto Publisher / Calendário / Campanhas / Análises / Contas**, editor SVG ao vivo e rota `/render` headless. |
| **`@storia/server`** | `apps/server` | Servidor local **Fastify v5** (REST + WebSockets), persistência atômica com snapshots `.history/`, guias `SKILL.md` nativos (`styleSkills/`) + 98 guias `STYLE.md` integrais do Lemo-Opuscar (`data/opuscar/`), **Gerenciador global de fontes offline** (`fontManager.ts` + endpoints `/api/fonts*`), **Suíte TTS de 12 provedores e Hub de Modelos Hugging Face com avaliação de hardware** (`tts.ts`, `ttsHub.ts`, `scripts/tts_local.py`), **motor Auto Publisher** (SQLite WAL `publisher.db`, cofre de credenciais `AES-256-GCM`, pontes **Publer / Buffer / Metricool**, **7 adaptadores OAuth 2.0 Nativos**, staging de mídia compatível com Range), provedor OAuth 2.1 + CIMD, Brand Kits, Community Packs, empacotamento `.storia`, atualizador Estável/Nightly e exportador Playwright → FFmpeg. |
| **`@storia/mcp`** | `apps/mcp` | Servidor **Model Context Protocol** (`stdio` e Streamable HTTP `/mcp`) com **90 ferramentas** para direção ao vivo, auditoria visual, `capture_frame`, **inspeção do Hub TTS e Hugging Face**, Brand Kits, miniaturas, exportação e **9 ferramentas de automação do Auto Publisher**. |
| **`@storia/desktop`** | `apps/desktop` | Aplicativo nativo em **Rust (Tauri v2)** com bandeja do sistema traduzida, supervisão de processos via Win32 Job Object, diálogos nativos do sistema operacional, instaladores multiplataforma e launcher CLI `storia-launcher`. |

---

## 2. Motor de direção de arte multi-estilo (107 skills visuais)

Os estilos agora ficam na visão dedicada **Estilos** do painel principal (`StylesOverviewView.tsx`, fora da barra lateral do Editor) e são modelados como **skills completas de direção de arte para IA**, servidas em `GET /api/director/styles` e `GET /api/director/guides/*`.

![Galeria de Estilos Principais Storia e Lemo-Opuscar](../assets/screenshots/styles-customization.png)
*Visão dedicada **Estilos** separando os **9 estilos Principais Storia** e os **98 estilos de cinema Lemo-Opuscar**, com busca e filtro de 15 categorias.*

### Coleção Principal Storia (9 estilos nativos, `collection: "storia"`)
Cada estilo traz capa SVG `1280×720` (`apps/studio/public/style-covers/*.svg`) e sua skill nativa (`apps/server/src/styleSkills/`):

| ID | Código | Estilo | Notas visuais e do motor |
|---|---|---|---|
| `storia_editorial` | `ST` | **Storia Editorial 2D** | Narrativa editorial principal (`storia-editorial.md`). |
| `a4_cozy` | `A4` | **Cozy Storytelling** | Estética ilustrada aconchegante + rig `cozy_minimal` (`cozy-storytelling.md`). |
| `a5_historical` | `A5` | **Historical Cartoon** | Traço de cartum histórico + rig `historical_cartoon` (`historical-cartoon.md`). |
| `c1_stylized_3d` | `3D` | **3D Clay & Toon Studio** | Sombreamento volumétrico estilo argila, destaques especulares e formas chanfradas (`clay-toon-3d.md`). |
| `c2_kurzgesagt` | `KZ` | **Kurzgesagt** | Geometria vetorial plana sem contorno com divisão luz/sombra 50/50 — orienta arte original por tema em vez de reciclar sprites genéricos (`kurzgesagt.md`). |
| `c5_paper_cutout` | `PAP` | **Paper Cutout** | Recorte de papel em camadas com contorno de silhueta em 8 direções no `StoriaRenderer.ts` (`paper-cutout.md`). |
| `c6_scitech_infographic` | `LAB` | **Sci-Tech Lab** | Infográficos científicos de alto contraste e diagramas precisos (`scitech-lab.md`). |
| `c7_editorial_cutaway` | `DOC` | **Editorial Cutaway** | Cortes transversais documentais e ilustrações com legendas em camadas (`editorial-cutaway.md`). |
| `c10_hybrid_2d3d` | `C3D` | **Cartoon & 3D World** | Personagens 2D em mundos com profundidade 3D adaptado de `mromidev/claude-animated-shorts`, com rig `cartoon_bean_2d` (tinta ameixa `#241726` variável) e perfil sem grão + DOF (`cartoon-3d-world.md`). |

### Opuscar Film Library (98 estilos, `collection: "opuscar"`)
Integrada integralmente de [`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar) em **15 categorias** (`opuscar_<slug>`, excluindo `living-screencast`), em `apps/server/data/opuscar/` (`STYLE.md`, `DIRECTOR.md`, `TECHNIQUE.md`, `CREDITS.md`, `LICENSE.txt`, `REUSE.toml`) com adaptador nativo do Storia Studio. Guias sob **CC BY-NC 4.0** (uso não comercial, SecondFirst Pty Ltd / LemoLab) e capas sob **CC BY 4.0**.

---

## 3. Gerenciador global de fontes offline (`/api/fonts`)

Implementado em `apps/server/src/fontManager.ts` (`UserFontManager`) e no registro reativo `FontFace` em `apps/studio/src/lib/fonts.ts` (`useInstalledFonts()`):

- **Armazenamento:** `<modelsDir>/fonts/` com gravação atômica em `manifest.json` e cache `.catalog-cache.json` (TTL de 12 h + catálogo offline curado).
- **Paridade 1:1 offline:** `GET /api/fonts` combina fontes do usuário e fontes OFL embutidas (`source: "bundled"`). Tanto `App.tsx` quanto `RenderHarness.tsx` (Chromium headless) chamam `ensureBundledFontsLoaded()`, garantindo renderização idêntica offline; `ensureGoogleFontLoaded()` ignora CSS remoto para famílias já instaladas localmente.
- **Endpoints REST:** `GET /api/fonts`, `GET /api/fonts/:filename` (`X-Content-Type-Options: nosniff`), `GET /api/fonts/library/search` (Google Fonts, Fontsource Open Source e Fontshare), `POST /api/fonts/import` (até 24 arquivos, máx. `15 MB`, validação de extensão e *magic bytes*), `POST /api/fonts/library/install` (até 6 pesos via allowlist HTTPS com verificação manual de redirecionamentos + fallback CSS2), `PATCH /api/fonts/:id` e `DELETE /api/fonts/:id` (peso único ou `?byFamily=true`).

---

## 4. Rigs, Legendas, Áudio e Exportação 1:1

![Inspetor de personagens articulados 2D](../assets/screenshots/editor-inspector-cast.png)
*Inspetor de rigs 2D com poses, expressões, keyframes, paralaxe e formas de onda na linha do tempo.*

![Configurações do motor WebGL2 e PixiJS](../assets/screenshots/settings-render.png)
*Parâmetros em **Ajustes › Renderização**: qualidade de preview, *Motion Blur*, obturador, limite de cache GPU, antialiasing e *Pixel Snap*.*

- **Personagens 2D articulados (elenco opcional):** cinemática inversa (IK) em pernas e braços, rigs dedicados (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d`), 24 figurinos por papel, +26 penteados, poses, expressões, piscar/respiração orgânicos e sprites modulares. O elenco é estritamente opcional (`cast: []`).
- **Projeção de títulos em espaço de tela:** `TextLayerSchema.parallaxDepth` tem padrão `0` via helpers compartilhados em `@storia/schema`, evitando deslocamento ou corte de títulos centralizados durante movimentos de câmera.
- **Legendas, TTS e movimento:** 39 presets estilo CapCut/Reels e Explicativos, karaokê palavra por palavra, importação `.srt`/`.vtt`, transcrição offline com Whisper, **12 provedores TTS** (`Windows SAPI`, `macOS Say`, `Edge-TTS Neural`, `Hugging Face TTS Hub [BETA]`, `Google Gemini TTS`, `Google Cloud Chirp 3 HD`, `Piper ONNX`, `Kokoro-82M`, `ElevenLabs`, `VoiceStudio`, `OpenAI`, `API HTTP personalizada`) com pontuação de compatibilidade GPU/VRAM e gerenciamento de runtimes Python em 1 clique, 48 transições com SFX sintetizados e 66 efeitos temporais.
- **Bibliotecas gratuitas integradas (sem API Key):** `Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive Audio`, `Game & Pixel Art Sprites`, `OpenMoji` e `Storia SVG Backgrounds`, com atribuição automática em `credits.txt`.
- **Exportação 1:1 Playwright → FFmpeg:** renderização paralela multi-worker, *motion blur* sub-quadro, codificação GPU (`NVENC`, `VideoToolbox`, `VAAPI`/`QSV`) com fallback automático para CPU (`libx264`) e masterização em 2 passadas a **`-16 LUFS` (EBU R128)**.

---

## 5. Subsistema de Auto Publisher e distribuição social

Localizado em `apps/server/src/publisher/`, o motor do Auto Publisher roda localmente dentro do `@storia/server` sem depender de banco de dados na nuvem:

- **Persistência SQLite WAL (`publisher.db`):** armazena `accounts`, `bridge_integrations`, `oauth_app_configs`, `export_templates`, `metadata_templates`, `campaigns`, `scheduled_posts`, `queue_jobs`, `published_posts` e `analytics_snapshots` com `PRAGMA busy_timeout = 5000` e `PRAGMA foreign_keys = ON`.
- **Arquitetura dupla de publicação:**
  - **Pontes Multiplataforma (`bridgeService.ts`):** **Publer REST API v1** (upload binário direto de MP4 até 200 MB), **Buffer GraphQL API** e **Metricool REST API v2**.
  - **Adaptadores Nativos Modulares por Plataforma (`adapters/*.ts`):** **YouTube Shorts** (upload retomável + miniaturas personalizadas), **TikTok** (streaming multi-chunk de 10 MB), **Instagram Reels** (troca de token Meta de 60 dias + URL temporária com suporte a Range), **Facebook Reels** (tokens multi-Página + upload direto), **X Video**, **LinkedIn Video** e **Pinterest Video**.
- **Agendador, Campanhas e Analytics (`schedulerService.ts`, `metadataService.ts`, `analyticsService.ts`):** motor de horários de pico do Smart Scheduler, fila persistente com retentativas por *exponential backoff*, variações de metadados IA em 5 tons × 6 idiomas e KPIs ao vivo pós-publicação.

---

[← Guia rápido do editor](./editor-guide.md) · [Próximo: Referência técnica MCP →](./mcp-and-remote.md)
