# Referência técnica MCP e acesso remoto

O Storia Studio implementa nativamente o **Model Context Protocol (MCP)** (`2025-11-25`) para que clientes de IA (**Claude Code**, **Claude Web/Desktop**, **ChatGPT**, **Codex CLI**, **OpenCode**, **Google Antigravity**, **Gemini**, **Cursor**) possam inspecionar quadros renderizados, editar cenas, gerenciar Brand Kits, sincronizar legendas, importar recursos, acionar exportações MP4 e automatizar **publicações e agendamentos em redes sociais** ao vivo.

---

## 1. Modo local (`stdio`)

1. Compile o workspace (`pnpm build`).
2. Use `scripts/mcp-config.example.json` apontando para `apps/mcp/dist/index.js`:

```json
{
  "mcpServers": {
    "storia-studio": {
      "command": "node",
      "args": ["/caminho/para/storia_studio/apps/mcp/dist/index.js"],
      "env": {
        "STORIA_SERVER_HOST": "127.0.0.1",
        "STORIA_SERVER_PORT": "4310"
      }
    }
  }
}
```

---

## 2. Modo remoto (`Streamable HTTP` em `/mcp`, OAuth 2.1 e CIMD)

![Ajustes — Rede local e Streamable HTTP /mcp](../assets/screenshots/settings-network.png)
*Modo local vs. LAN, porta do servidor, endpoint `/mcp`, status OAuth 2.1 + PKCE e token Bearer em **Ajustes › Rede local (LAN)**.*

Abra **Configurações › Remoto (Túnel)** ou **Configurações › MCP para IAs**:

- **Túneis HTTPS integrados:** suporta **Cloudflare Tunnel** (recomendado para conectores web de IA e staging de vídeos sociais) e **ngrok**, com instalação de binários em 1 clique.
- **Conformidade com padrões:**
  - **RFC 9728** Protected Resource Metadata (`/.well-known/oauth-protected-resource` e `/.well-known/oauth-protected-resource/mcp`).
  - **RFC 8414 e OIDC** Authorization Server Metadata com `client_id_metadata_document_supported: true`.
  - **OAuth 2.1 + PKCE (`S256`)** com Registro Dinâmico de Clientes (RFC 7591), portas loopback efêmeras RFC 8252 §7.3 (Claude Code, Codex, OpenCode) e **CIMD** (Google Antigravity).
  - **Link Móvel em 1 clique:** emite um cookie assinado `HttpOnly; SameSite=Lax; Secure` para edição em celular/tablet; rotacionar o link revoga imediatamente todas as sessões móveis ativas.

---

## 3. Cloudflare Persistent Tunnel (Named Token) e prevenção de `502`

![Ajustes — Cloudflare Persistent Tunnel e Service URL HTTP](../assets/screenshots/settings-remote-tunnel.png)
*Painel **Conexão remota** exibindo `cloudflared`, modo Named Token, ponte IPv6 `[::1]` ativa e a **Service URL** HTTP copiável para evitar erro `502` (porta padrão `4310`).*

Se você deseja um domínio personalizado permanente (por exemplo, `https://studio.seudominio.com`) para **MCP**, **acesso móvel**, **Redirect URIs OAuth 2.0** e **staging de vídeo para Instagram / Buffer / Metricool**:

1. Abra o [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/) → **Networks → Tunnels → Create a tunnel → Cloudflared**.
2. Copie o **Tunnel Token** (`eyJhIjoi...`).
3. Em **Public Hostname**, configure a rota do seu domínio com a **Service URL exata exibida dentro do Storia Studio**:
   - **Service Type:** `HTTP` *(nunca `HTTPS` — o Cloudflare faz a terminação TLS automaticamente!)*
   - **URL:** `127.0.0.1:4310` *(o servidor local do Storia Studio, NÃO a porta `localhost:5173` do Vite!)*
4. No Storia Studio → **Configurações → Remoto (Túnel) → Cloudflare Tunnel**:
   - Selecione **URL Persistente (Zero Trust Named Tunnel Token)**.
   - Cole seu **Tunnel Token** e seu **Hostname Persistente** (ex.: `studio.seudominio.com`).
   - Clique em **Ativar túnel agora**.

::: warning Evitando erros `502 Bad Gateway`
Apontar a rota Public Hostname do Cloudflare para `https://localhost:5173` ou `https://127.0.0.1:4310` causa **HTTP 502 Bad Gateway**, pois o Storia Studio serve HTTP local puro em `127.0.0.1:4310`. O Storia Studio inspeciona continuamente os logs de ingress do `cloudflared` e exibe um banner de diagnóstico ao vivo com a **Service URL** exata (`http://127.0.0.1:4310`) caso a rota configurada no painel do Cloudflare esteja divergente.
:::

### Sobre a descoberta de URL do túnel `ngrok`
Ao usar **ngrok**, o Storia Studio consulta automaticamente a API local ao vivo do ngrok (`http://127.0.0.1:4040/api/tunnels`) para identificar o túnel HTTPS ativo que encaminha para a porta do Storia, garantindo que a URL do Studio e a URL `/mcp` exibidas sejam sempre precisas. Para **ChatGPT Web** e **Claude Web**, prefira **Cloudflare Tunnel**, pois os domínios gratuitos `*.ngrok-free.*` exibem uma página HTML intersticial de aviso que bloqueia a descoberta de metadados OAuth 2.1.

---

## 4. Ferramentas MCP do Auto Publisher (9 ferramentas dedicadas)

![Central IA e MCP](../assets/screenshots/ai-mcp-workspace.png)
*Gerador de configuração MCP, perfil de ferramentas e as 9 ferramentas dedicadas do Auto Publisher.*

Além das ferramentas de linha do tempo, elenco, assets, legendas, áudio e exportação, o Storia Studio expõe **9 ferramentas MCP do Auto Publisher** para que agentes de IA gerenciem toda a distribuição social ponta a ponta:

| Ferramenta MCP | Finalidade |
|---|---|
| `publish_video` | Exporta (se necessário), gera metadados e publica imediatamente em uma ou mais contas conectadas. |
| `schedule_video` | Agenda um vídeo no Calendário de Conteúdo em um timestamp ISO-8601 específico ou no horário de pico do AI Smart Scheduler. |
| `cancel_publication` | Cancela um job pendente, agendado ou em retentativa antes da publicação. |
| `connect_platform` | Inicia um fluxo seguro de conexão OAuth 2.0 aprovado no navegador (ou cria uma conta Sandbox local de teste). |
| `disconnect_platform` | Remove uma conta conectada e apaga suas credenciais criptografadas *(apenas no host desktop local)*. |
| `generate_metadata` | Gera títulos, legendas, descrições, hashtags, palavras-chave e CTAs adaptados por plataforma (5 tons, 6 idiomas). |
| `get_analytics` | Consulta KPIs pós-publicação (visualizações, tempo de exibição, retenção, CTR, engajamento, seguidores, melhores vídeos). |
| `get_queue` | Inspeciona jobs persistentes da fila por estado e o status das contas conectadas. |
| `create_campaign` | Monta uma campanha automatizada de vários dias (ex.: 20 vídeos em 30 dias) usando qualquer preset de crescimento. |

Veja o **[Guia completo do Auto Publisher](./auto-publisher.md)** e o **[Guia de conexão de contas sociais](./social-accounts-guide.md)** para todos os detalhes.

---

## 5. Ferramentas MCP de TTS e Hub de Modelos Hugging Face

O Storia Studio expõe **7 ferramentas MCP dedicadas de TTS e Hub de Modelos** (**90 ferramentas** no total) compatíveis com todos os **12 provedores TTS**:

| Ferramenta MCP | Finalidade |
|---|---|
| `list_tts_providers` | Lista os 12 provedores TTS (`windows_sapi`, `macos_say`, `edge_tts`, `huggingface`, `gemini_tts`, `google_cloud_tts`, `elevenlabs`, `voicestudio`, `piper`, `kokoro`, `openai`, `custom_api`) e seu status. |
| `list_tts_voices` | Lista as vozes disponíveis por provedor (em `huggingface`, retorna apenas os modelos e vozes instalados localmente). |
| `inspect_tts_hub` | Inspeciona diagnóstico de hardware (GPU/VRAM, RAM, disco), Python/PyTorch/CUDA, status de sessão HF (sem expor tokens), modelos instalados, catálogo curado com pontuação e runtimes Python. |
| `search_huggingface_tts` | Busca modelos `text-to-speech` no Hugging Face filtrados por consulta, idioma, ordenação e compatibilidade com seu hardware (`onlyCompatible`). |
| `inspect_huggingface_tts_model` | Inspeciona arquivos, pesos, licença, runtime e pontuação de compatibilidade de qualquer repositório `autor/modelo`. |
| `generate_tts_voice` | Sintetiza narração em WAV `48 kHz` e insere na linha do tempo (suporta `pitch`, `modelId`, `stylePrompt` e legendas Whisper opcionais). |
| `generate_tts_from_subtitles` | Sintetiza narração diretamente a partir das legendas do projeto (`grouped` ou `individual` sincronizado por bloco). |

---

## 6. Skills de direção de arte visual e auditoria automática

Agentes MCP têm acesso às **107 skills visuais integradas** (9 estilos Principais Storia + 98 estilos de cinema Lemo-Opuscar em 15 categorias, documentação CC BY-NC 4.0):

- **`list_animation_styles({ collection, category, query, compact })`** — filtra por `collection` (`"all"`, `"storia"` ou `"opuscar"`), categoria ou texto (`compact` ativo por padrão para `"all"` / `"opuscar"`).
- **`get_style_direction_guide({ styleId, filename })`** — retorna o `SKILL.md` / `STYLE.md` integral (com adaptador nativo do Storia Studio) ou os guias globais (`opuscar-director.md`, `opuscar-technique.md`, `opuscar-credits.md`).
- **Auditoria visual (`audit.ts`):** detecta `text_shifted_by_camera_parallax`, `repetitive_procedural_prop`, `solo_host_monotony` e `flat_framing_variety`.
- **Listagem de fontes:** `GET /api/fonts` retorna fontes OFL embutidas e todas as fontes importadas/baixadas em **Configurações › Fontes**.

---

## 7. Limites de segurança Zero-Trust

- **Cofre de Segredos Criptografado (`AES-256-GCM`):** chaves de API TTS, tokens de túnel, API keys do Publer/Buffer/Metricool e tokens OAuth2 sociais são criptografados no disco com uma chave local de 256 bits (`~/.storia-studio/.vault.key`). Nunca são expostos em texto plano via REST.
- **Isolamento estrito de administração local:** mutações de credenciais, pontes, OAuth social, túnel, bibliotecas, onboarding, idioma e atualizador exigem requisições diretas em `127.0.0.1` sem cabeçalhos de proxy ou MCP (`403 Forbidden` caso contrário).
- **Restrição de disco no HTTP `/mcp`:** ferramentas de leitura/escrita arbitrária no sistema de arquivos do host ficam desabilitadas no `/mcp` remoto.
- **Anti-SSRF e Anti-XSS:** downloads externos validam HTTPS + DNS em cada redirecionamento; downloads de fontes gratuitas restringem-se a uma allowlist HTTPS de CDNs confiáveis com validação manual por redirecionamento e *magic bytes*; SVGs enviados são sanitizados e servidos com cabeçalhos CSP em sandbox.

Veja a **[Política de segurança](./security.md)** completa e a **[Central de ajuda e solução de problemas](./troubleshooting.md)**.

---

[← Arquitetura](./architecture.md) · [Próximo: Releases e atualizações →](./releases-and-updates.md)
