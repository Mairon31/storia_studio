<div align="center">

<img src="../../apps/desktop/src-tauri/icons/icon.png" alt="Storia Studio" width="112" height="112" />

# Storia Studio

**Estúdio *local-first* de edição de vídeo 2D & Retrô, animação e Auto Publisher multiplataforma, com motor WebGL2 a 60 FPS, 23 estilos de animação completos, interface 100% em 4 idiomas e controle ao vivo por IA via MCP.**

<p>
  <a href="../../README.md">English</a> ·
  <a href="./README.es.md">Español</a> ·
  <strong>Português</strong> ·
  <a href="./README.fr.md">Français</a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./README.ru.md">Русский</a> ·
  <a href="./README.hi.md">हिन्दी</a>
</p>

<p>
  <img src="../assets/badge-version.svg" alt="v0.2.3" />
  <img src="../assets/badge-platforms.svg" alt="Windows · macOS · Linux" />
  <img src="../assets/badge-engine.svg" alt="WebGL2 · Rust Tauri v2" />
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="Comunidade no Discord" />
  </a>
</p>

<p>
  <a href="#download-e-início-rápido">Download</a> ·
  <a href="../pt/getting-started.md">Documentação</a> ·
  <a href="../pt/auto-publisher.md">Auto Publisher</a> ·
  <a href="../pt/social-accounts-guide.md">Guia de Contas Sociais</a> ·
  <a href="../pt/mcp-tutorial.md">Tutorial IA (MCP)</a> ·
  <a href="../pt/troubleshooting.md">Ajuda e FAQ</a> ·
  <a href="https://discord.gg/ahJM3hyFWr">Discord</a>
</p>


<br />

<img src="../assets/screenshots/editor-workspace.png" alt="Storia Studio — Editor WebGL2 a 60 FPS sem distrações com rigs 2D, legendas karaokê e timeline multipista" width="100%" />

<p><sub><em>Editor WebGL2 em tela cheia (60 FPS) com rigs 2D articulados, legendas karaokê palavra por palavra, Inspetor ao vivo e formas de onda multipista.</em></sub></p>

</div>

---

## O que é o Storia Studio?

**Storia Studio** é um editor de vídeo não linear (NLE) *local-first* e uma **suíte de publicação social** criada para produtores de conteúdo narrativo, educativo, vídeos curtos (Shorts/Reels/TikTok) e animação 2D ou retrô. Ele roda **100% localmente** no Windows, macOS e Linux, mantém seus projetos e credenciais criptografados na sua máquina (`AES-256-GCM`), oferece **localização 100% em inglês, espanhol, português e francês** no Desktop, Web Studio, API e Documentação, publica diretamente em **7 redes sociais** (via **Publer / Buffer / Metricool** ou **OAuth 2.0 Nativo**) e permite que agentes de IA dirijam sua linha do tempo e agendem campanhas ao vivo pelo padrão **Model Context Protocol (MCP)**.

## Tour visual

<table>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/home-dashboard.png" alt="Painel unificado de projetos" width="100%" />
      <br /><sub><strong>Painel unificado de projetos</strong> — Capas WebGL2 automáticas, filtros <code>9:16</code> / <code>16:9</code> / <code>1:1</code> e navegação rápida.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/styles-customization.png" alt="Estilos de animação completos" width="100%" />
      <br /><sub><strong>Estilos de animação completos</strong> — Alterne personagens, cenários, legendas e shaders em 1 clique (Kurzgesagt, 3D Clay, Anime Cel, PSX 1998, Paper Cutout).</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/tts-model-hub.png" alt="TTS (12 provedores) e Model Hub (BETA)" width="100%" />
      <br /><sub><strong>TTS (12 provedores) e Model Hub (BETA)</strong> — Diagnóstico de GPU/VRAM em tempo real, modelos Hugging Face pontuados e runtimes Python em 1 clique.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-calendar.png" alt="Calendário e Smart Scheduler IA" width="100%" />
      <br /><sub><strong>Calendário e Smart Scheduler IA</strong> — Agendamento drag-and-drop em 7 redes sociais com horários de pico sugeridos por IA.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-analytics.png" alt="Painel de Analytics" width="100%" />
      <br /><sub><strong>Painel de Analytics</strong> — Visualizações, tempo assistido, retenção, CTR, engajamento e exportação CSV/JSON.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/export-modal.png" alt="Exportação FFmpeg 1:1 via GPU" width="100%" />
      <br /><sub><strong>Exportação FFmpeg 1:1 via GPU</strong> — Render paralelo <code>NVENC</code> / <code>VideoToolbox</code> / <code>VAAPI</code>, motion blur e masterização <code>-16 LUFS</code>.</sub>
    </td>
  </tr>
</table>

## Principais destaques

| Recurso | O que está incluído |
|---|---|
| **Motor WebGL2 a 60 FPS e Espaço de Trabalho Minimalista** | Editor em tela cheia sem distrações, pré-visualizações automáticas de capa de projeto via WebGL2, prévia determinística em `9:16`, `16:9`, `1:1` e **4K**, linha do tempo multipista magnética com formas de onda Web Audio, vídeo B-roll MP4/WebM + Chroma Key, Editor de Curvas (Graph Curve Editor), Beat Grid, editor de código SVG ao vivo e Undo/Redo atômico. |
| **Auto Publisher, Calendário, Campanhas e Analytics** | Publique projetos concluídos diretamente no **YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn e Pinterest** via **Publer API** (upload direto de MP4 até 200 MB, sem túnel), **Buffer GraphQL**, **Metricool** ou **OAuth 2.0 Nativo Direto**. Inclui modelos de exportação FFmpeg, metadados com IA (5 tons × 6 idiomas), Calendário com arrastar e soltar, AI Smart Scheduler, Campanhas de vários dias, fila SQLite WAL e painel de Analytics. |
| **23 estilos de animação completos** | Troque de estilo para transformar personagens, cenários, sprites, formas, tipografia, legendas e shaders GPU: **3D Clay & Toon**, **Kurzgesagt Vector**, **Anime Cel**, **Retro PSX 1998**, **Paper Cutout**, **Pixel 16-bit**, **Rubber Hose 1930s**, **Noir**, **Mitologia** e Stickman A1–B8. |
| **Personagens 2D articulados** | Cinemática inversa (IK) em pernas e braços, 24 figurinos por papel, +26 penteados, poses, expressões, piscar/respiração orgânicos e composição com sprites modulares. |
| **Legendas, Whisper e TTS (12 provedores)** | 39 presets estilo CapCut/Reels com destaque karaokê palavra por palavra, transcrição offline com **Whisper**, Auto Jump-Cut para cortar silêncios, **12 motores TTS** (**Windows SAPI**, **macOS Say**, **Edge-TTS Neural $0**, **Hugging Face TTS Hub [BETA]**, **Google Gemini TTS**, **Google Cloud Chirp 3 HD**, **Piper ONNX**, **Kokoro-82M**, **ElevenLabs**, **VoiceStudio**, **OpenAI**, **API HTTP personalizada**) e download local de modelos avaliados para seu hardware. |
| **Exportação 1:1 com FFmpeg** | Exportação paralela em GPU (`NVENC`, **macOS VideoToolbox**, Linux `VAAPI`/`QSV`) ou CPU (`libx264`), *motion blur* sub-quadro, gerador de miniaturas/capas e masterização de loudness EBU R128 em 2 passadas a **`-16 LUFS`**. |
| **Bibliotecas gratuitas integradas e Áudio do Usuário** | Milhões de SVGs, ícones, músicas e SFX CC0/CC-BY sem API Key (**Openverse**, **Iconify**, **Wikimedia Commons**, **Internet Archive**, **OpenMoji**) com `credits.txt` automático, além de importador pessoal de áudio/SFX/música e Community Packs. |
| **IA ao vivo (90 ferramentas MCP) e Zero-Trust** | Controle bidirecional `stdio` e Streamable HTTP `/mcp` (incluindo **9 ferramentas MCP do Auto Publisher** e **ferramentas de inspeção do Hub TTS do Hugging Face**) com **OAuth 2.1 + PKCE + CIMD** (Claude Code, Claude, ChatGPT, Codex, OpenCode, Antigravity, Gemini), diagnóstico de `502` em Cloudflare Persistent Tunnel, Brand Kits, pacotes `.storia`, cofre de segredos `AES-256-GCM` e aplicativo nativo em **Rust (Tauri v2)**. |

## Download e início rápido

### Aplicativo Desktop (Windows · macOS · Linux)

Baixe o instalador nativo para o seu sistema operacional na aba **Releases** deste repositório:

- **Estável (`v*`):** recomendado para produção diária (`.exe`, `.msi`, `.dmg`, `.AppImage`, `.deb`, `.rpm`).
- **Nightly (`nightly`):** compilação automática a cada commit na branch `master`. Alterne entre **Estável** e **Nightly** a qualquer momento em **Configurações › Atualizações** para atualizações internas verificadas por SHA-256 em 1 clique com reinício automático.

Na primeira execução, um **assistente inicial (Onboarding)** guiado em 6 etapas configura seu idioma, pastas, bibliotecas gratuitas, modelos de voz e preferências de rede.

### Pelo código-fonte

```bash
pnpm install
pnpm build
pnpm dev
```

## Documentação e ajuda ao usuário

Guias completos, tutoriais passo a passo e solução de problemas estão disponíveis em [`docs/`](../README.md) (em **English**, **Español**, **Português** e **Français** no GitHub Pages):

- **[Primeiros passos e instalação](../pt/getting-started.md)** — Pré-requisitos, instaladores Desktop, assistente de Onboarding e comandos de desenvolvimento.
- **[Guia rápido do editor](../pt/editor-guide.md)** — Espaço de trabalho minimalista, Pré-visualizações de Capa, importação de áudio/SFX/música, Brand Kits, atalhos e exportação MP4.
- **[Suíte TTS e Hub de Modelos (BETA)](../pt/tts-and-model-hub.md)** — 12 provedores TTS (Edge-TTS, Hugging Face TTS Hub, Gemini TTS, Google Cloud Chirp 3 HD, Piper, Kokoro, ElevenLabs, OpenAI), pontuação de compatibilidade GPU/VRAM e gerenciamento de runtimes Python em 1 clique.
- **[Auto Publisher, Calendário, Campanhas e Analytics](../pt/auto-publisher.md)** — Fluxo completo para publicação social automatizada, modelos de exportação, metadados IA, Calendário de Conteúdo, Campanhas, Analytics e 9 ferramentas MCP.
- **[Guia de conexão de contas sociais](../pt/social-accounts-guide.md)** — Tutoriais passo a passo para **Publer**, **Buffer**, **Metricool** e **OAuth 2.0 Nativo Direto** (YouTube, TikTok, Instagram, Facebook, X, LinkedIn, Pinterest).
- **[Central de ajuda, FAQ e solução de problemas](../pt/troubleshooting.md)** — Resolva erros `502 Bad Gateway` de Service URL no Cloudflare, problemas de URL do ngrok, OAuth `access_denied` / `redirect_uri_mismatch`, erros de FFmpeg/GPU, autenticação MCP e backups da `.vault.key`.
- **[Tutorial passo a passo de vídeo com IA (MCP)](../pt/mcp-tutorial.md)** — Conecte Gemini, ChatGPT, Claude Code, Codex, OpenCode ou Antigravity (local ou via túnel) com prompt mestre pronto para uso e demonstração real de teste.
- **[Arquitetura e motor criativo](../pt/architecture.md)** — Estrutura do monorepo, 23 estilos de animação, rigs de personagens, motor SQLite do Auto Publisher e pipeline FFmpeg.
- **[Referência técnica MCP e acesso remoto](../pt/mcp-and-remote.md)** — RFC 9728, OAuth 2.1 + PKCE, CIMD, Cloudflare Persistent Tunnels vs. ngrok e modelo Zero-Trust.
- **[Releases, canais e atualizações automáticas](../pt/releases-and-updates.md)** — Canais Estável/Nightly, atualizador interno com SHA-256 e builds locais Desktop em Rust.
- **[Política de segurança](../pt/security.md)** — Cofre criptografado `AES-256-GCM`, isolamento de administração local, staging efêmero de mídia e relato responsável de vulnerabilidades.

## Comunidade e contribuição

Entre na comunidade oficial do **Discord** para acompanhar novidades, atualizações Estável/Nightly, suporte, feedback e futuras integrações do Storia Studio:

<p>
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="Entrar no Discord do Storia Studio" />
  </a>
</p>

Quer contribuir com correções de bugs ou melhorias? Leia primeiro o guia [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Licença

Copyright © 2026 Mairon Mayorga. Todos os direitos reservados.  
O fork é permitido exclusivamente para contribuir com melhorias e correções de bugs de volta ao repositório principal. Consulte [LICENSE.md](../../LICENSE.md) para os termos completos da licença.
