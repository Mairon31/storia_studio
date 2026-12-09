# Tutorial passo a passo: Crie um vídeo completo com IA via MCP

Com o **Storia Studio MCP**, você entrega um roteiro e uma direção criativa ao seu agente de IA favorito (**Gemini Web**, **ChatGPT Web**, **Claude Web / Desktop**, **Claude Code CLI**, **OpenAI Codex CLI**, **OpenCode**, **Google Antigravity** ou **Cursor**) e acompanha a IA **montar o vídeo inteiro ao vivo dentro do editor**: cenas, personagens articulados, enquadramento de câmera, narração TTS, legendas sincronizadas, música com auto-ducking, efeitos sonoros, auditoria visual quadro a quadro e exportação final em MP4.

---

## Resultado real de teste

Este vídeo vertical (`9:16`, 1m 22s) foi montado com o fluxo do **Storia Studio** a partir de um roteiro narrativo:

<ShortsDemoCard
  video-id="z7JmIlhiaOs"
  title="A máquina do tempo que não deixa você voltar"
  subtitle="Teste real montado no Storia Studio — narrativa animada 9:16 com legendas dinâmicas, ritmo visual, música e efeitos sonoros."
/>

---

## Passo 1 — Prepare o Storia Studio no seu computador

![Ajustes — Rede local LAN e token Bearer MCP](../assets/screenshots/settings-network.png)
*Habilite **Streamable HTTP (`/mcp`)**, copie/rotacione seu token Bearer mascarado e veja endereços locais/LAN em **Ajustes › Rede local (LAN)**.*

![Central IA e MCP](../assets/screenshots/ai-mcp-workspace.png)
*Na tela **IA e MCP**, escolha o cliente de IA, o perfil de ferramentas (`Otimizado` ou completo) e copie o snippet JSON/TOML ou o prompt completo.*

1. Abra o **Storia Studio Desktop** (ou rode `pnpm dev` a partir do código-fonte).
2. Vá em **Configurações › Rede Local (LAN)** e confirme que:
   - **Habilitar endpoint remoto `/mcp` (Streamable HTTP)** está ativado.
   - **Exigir Bearer Token para conexões remotas MCP** está ativado (recomendado).
3. Copie ou mantenha à mão seu **Token de Segurança MCP** (`storia_mcp_...`) nessa mesma tela.

---

## Passo 2 — Conecte seu agente de IA (SEM túnel ou COM túnel)

![Ajustes — Túnel remoto Cloudflare e ngrok](../assets/screenshots/settings-remote-tunnel.png)
*Para IAs na web, configure **Cloudflare Tunnel** ou **ngrok** em **Ajustes › Remoto (Túnel)** e copie a **Service URL** HTTP exata (padrão `http://127.0.0.1:4310`).*

| Cenário | Opção recomendada | Ideal para |
|---|---|---|
| **Sua IA roda no mesmo PC que o Storia Studio** | **Opção A — Sem túnel (Local)** | Claude Code CLI, Claude Desktop, Codex CLI, OpenCode, Google Antigravity, Cursor / VS Code |
| **Sua IA está na web ou em outro dispositivo** | **Opção B — Túnel HTTPS (Remoto)** | Gemini Web, ChatGPT Web, Claude Web ou CLI remota |

### Opção A — Sem túnel (Máquina local)

#### A1. HTTP Local (`http://localhost:4310/mcp`) — Configuração mais rápida

::: code-group

```bash [Claude Code CLI]
claude mcp add --transport http storia-studio "http://localhost:4310/mcp" \
  --header "Authorization: Bearer SEU_TOKEN_MCP"
```

```toml [Codex CLI (~/.codex/config.toml)]
[mcp_servers.storia_studio]
url = "http://localhost:4310/mcp"

[mcp_servers.storia_studio.http_headers]
Authorization = "Bearer SEU_TOKEN_MCP"
```

```json [OpenCode (opencode.json)]
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "storia_studio": {
      "type": "remote",
      "url": "http://localhost:4310/mcp",
      "headers": {
        "Authorization": "Bearer SEU_TOKEN_MCP"
      },
      "enabled": true
    }
  }
}
```

```json [Antigravity (~/.gemini/antigravity/mcp_config.json)]
{
  "mcpServers": {
    "storia_studio": {
      "serverUrl": "http://localhost:4310/mcp",
      "headers": {
        "Authorization": "Bearer SEU_TOKEN_MCP"
      }
    }
  }
}
```

:::

#### A2. `stdio` local
Copie a configuração pronta em **Configurações › MCP para IAs › Modo: Local stdio**:

```json
{
  "mcpServers": {
    "storia_studio": {
      "command": "node",
      "args": ["/caminho/para/storia_studio/apps/mcp/dist/index.js"],
      "env": {
        "STORIA_SERVER_URL": "http://localhost:4310"
      }
    }
  }
}
```

### Opção B — Com túnel HTTPS (Gemini Web, ChatGPT Web, Claude Web ou CLI remota)

1. Abra **Configurações › Remoto (Túnel)** no Storia Studio.
2. Selecione **Cloudflare Tunnel (Recomendado para IA)**:
   - Clique em **Instalar cloudflared** se ainda não estiver instalado.
   - Escolha **Quick Tunnel gratuito** (`https://xxxx.trycloudflare.com`) ou **URL Persistente (Zero Trust Named Tunnel Token)**.
3. Clique em **Ativar túnel agora** e copie a **URL MCP para IA** (`https://<seu-tunel>/mcp`).

> **Nota sobre ngrok gratuito:** domínios `*.ngrok-free.*` injetam uma página HTML intermediária que bloqueia a descoberta OAuth 2.1 no **ChatGPT Web** e **Claude Web**. Prefira o **Cloudflare Tunnel** para conectores web. Em clientes CLI sobre ngrok, o Storia inclui automaticamente `--header "ngrok-skip-browser-warning: true"`.

#### Conexão por plataforma

- **Gemini Web:** adicione um servidor MCP personalizado com `https://<seu-tunel>/mcp`. Quando a tela **Storia Studio · OAuth 2.1** abrir, cole seu **Token de Segurança MCP** e clique em **Autorizar acesso**.
- **ChatGPT Web:** ative o *Developer Mode* em **Settings › Apps & Connectors**, adicione `https://<seu-tunel>/mcp` com **OAuth** e aprove usando seu token MCP.
- **Claude Web / Desktop:** abra **Settings › Connectors › Add custom connector**, cole `https://<seu-tunel>/mcp` e conclua o login OAuth 2.1.
- **Claude Code CLI (remoto com OAuth 2.1 automático):**
  ```bash
  claude mcp add --transport http storia-studio "https://<seu-tunel>/mcp"
  ```
- **Codex CLI / OpenCode / Antigravity (remoto):** abra **Configurações › MCP para IAs**, selecione seu cliente + **Túnel HTTPS** e clique em **Copiar Config**.

---

## Passo 3 — Verifique a conexão

Envie uma verificação rápida antes de colar o roteiro completo:

```text
Verifique a conexão com o servidor MCP storia_studio chamando list_animation_styles, list_tts_providers, inspect_tts_hub e list_projects.
Me diga quantos estilos visuais, provedores TTS, modelos do Hugging Face instalados e projetos você consegue ver.
```

---

## Passo 4 — Prompt mestre com o seu roteiro (Copiar e colar)

```markdown
Produza e monte um vídeo completo no Storia Studio usando as ferramentas MCP do `storia_studio`.

## Configurações do Projeto
- **Nome do projeto:** [ex.: paradoxo_maquina_do_tempo]
- **Formato e qualidade:** 9:16 vertical (1080p, 30 FPS) — [mude para 16:9 para horizontal]
- **Estilo visual:** [Escolha um Principal: storia_editorial | a4_cozy | a5_historical | c1_stylized_3d | c2_kurzgesagt | c5_paper_cutout | c6_scitech_infographic | c7_editorial_cutaway | c10_hybrid_2d3d — ou qualquer um dos 98 estilos Lemo-Opuscar, ex.: opuscar_blueprint | opuscar_ink_wash]
- **Narração (TTS):** [ex.: edge_tts / huggingface / gemini_tts / google_cloud_tts / windows_sapi / macos_say / piper / kokoro / elevenlabs, português, velocidade 1.0]
- **Legendas:** Preset dinâmico karaokê palavra por palavra dentro das zonas seguras de Reels/Shorts
- **Música e SFX:** Trilha de fundo alinhada ao clima com auto-ducking sob a voz + efeitos sutis nas transições

## Roteiro Completo
"""
[COLE SEU ROTEIRO COMPLETO AQUI, DIVIDIDO EM BLOCOS OU PARÁGRAFOS]
"""

## Regras obrigatórias de direção
1. Primeiro chame `list_animation_styles` (`collection`: `"storia"` ou `"opuscar"`) e `get_style_direction_guide` para o estilo escolhido (além de `opuscar-director.md` e `opuscar-technique.md` para filmes Opuscar) para aplicar toda a skill de direção de arte.
2. Chame `list_tts_providers` e `list_tts_voices` (ou `inspect_tts_hub` se usar modelos do Hugging Face) para confirmar quais vozes estão instaladas e prontas.
3. Consulte `recommend_style_audio` (ou `search_audio_library`) para selecionar BGM e SFX coerentes.
4. Divida o roteiro em cenas com bom ritmo (2.5s–5s por plano), alternando enquadramentos (`wide`, `medium`, `closeup`), criando SVGs originais integrados via `create_svg_asset` (o elenco é opcional — omita personagens com `cast: []` quando diagramas, cortes ou cenários funcionarem melhor) e transições limpas.
5. Gere ou insira a narração, sincronize as legendas e aplique auto-ducking na música.
6. **Controle de qualidade visual obrigatório:**
   - Execute `audit_project` e corrija quaisquer avisos de sobreposição, zona segura ou áudio.
   - Chame `capture_frame` em pelo menos 3 instantes-chave (abertura, meio e final) para inspecionar os quadros reais renderizados e ajustar composição, tamanho de texto ou contraste.
7. Me avise quando a linha do tempo estiver pronta para eu revisar ao vivo antes de exportar (ou execute `start_export` se eu pedir).
```

---

## Passo 5 — Itere ao vivo em tempo real

Cada edição via MCP sincroniza instantaneamente por WebSocket no Storia Studio (e aparece no **AI Agent HUD** com desfazer em 1 clique):

- *"Execute `capture_frame` em 14s e verifique se o personagem está cobrindo as legendas."*
- *"Mude o estilo global do projeto para `c5_paper_cutout` e baixe o volume da música para -12 dB."*
- *"Ficou ótimo — execute `start_export` em 1080p 30 FPS."*

---

[← Guia rápido do editor](./editor-guide.md) · [Referência técnica MCP e túneis →](./mcp-and-remote.md)
