# Central de ajuda, FAQ e solução de problemas

Encontrou algum problema com **Cloudflare Tunnel (`502 Bad Gateway`)**, **URLs do ngrok**, **logins sociais OAuth 2.0**, **uploads do Instagram/Buffer/Metricool**, **exportações FFmpeg**, **Capas de Projeto** ou **conexões MCP com IA**? Veja abaixo a causa exata e a solução passo a passo.

::: tip Comando rápido de diagnóstico
Se você estiver rodando a partir do código-fonte (ou quiser uma verificação completa de Node.js, FFmpeg, codificadores GPU e Playwright Chromium), execute:
```bash
pnpm doctor
```
:::

---

## 1. Solução de problemas de Cloudflare Tunnel e ngrok

![Referência da Service URL HTTP no Cloudflare Tunnel](../assets/screenshots/settings-remote-tunnel.png)
*Copie a **Service URL** HTTP exata exibida em **Ajustes › Remoto (Túnel)** (padrão `127.0.0.1:4310`) na rota do Cloudflare Zero Trust para evitar `502 Bad Gateway`.*

### Erro: Cloudflare Persistent Tunnel exibe `502 Bad Gateway`

**Sintoma:** O Storia Studio informa que o túnel Cloudflare está **Conectado**, os logs do túnel mostram `Registered tunnel connection`, mas ao abrir seu domínio personalizado (ex.: `https://sta.miraku.app`) aparece **HTTP 502 Bad Gateway**.

**Causa raiz:** No **Cloudflare Zero Trust Dashboard**, a rota **Public Hostname → Service URL** do túnel está apontando para o protocolo ou a porta errada — mais comumente:
- `https://localhost:5173` *(protocolo `https://` errado E porta de dev do Vite em vez do servidor do Storia!)*
- `https://127.0.0.1:4310` *(o servidor local do Storia usa `HTTP` local puro, não `HTTPS` — o Cloudflare faz a terminação TLS para você!)*

**Solução passo a passo:**
1. Abra **Configurações → Remoto (Túnel)** no Storia Studio e selecione **Cloudflare Tunnel → URL Persistente (Zero Trust Named Tunnel Token)**.
2. Copie a **Service URL** exata exibida pelo Storia Studio — por padrão:
   ```text
   http://127.0.0.1:4310
   ```
   *(Se você personalizou `STORIA_SERVER_PORT`, use essa porta exata com `http://`.)*
3. Abra o [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/) → **Networks → Tunnels** → selecione seu túnel → **Configure → Public Hostname**.
4. Edite a rota do seu hostname e defina:
   - **Service Type:** `HTTP` *(NÃO `HTTPS`!)*
   - **URL:** `127.0.0.1:4310`
5. Clique em **Save hostname**. As alterações propagam em ~5 segundos e o monitor de túnel integrado do Storia Studio removerá automaticamente o aviso de divergência de rota.

::: info Detecção integrada de erro 502
O Storia Studio analisa continuamente os logs de ingress ao vivo do Cloudflare (`Updated to new configuration`) e exibe um **Aviso de Rota** automático dentro de **Configurações → Remoto (Túnel)** sempre que a Service URL configurada no painel do Cloudflare não corresponder ao host e à porta HTTP locais do Storia.
:::

---

### Erro: ngrok retorna uma URL de túnel incorreta ou desatualizada

**Sintoma:** Ao iniciar o ngrok, aparece uma URL antiga ou que não corresponde ao endpoint HTTPS ativo.

**Solução:**
1. O Storia Studio consulta a API local de inspeção do ngrok (`http://127.0.0.1:4040/api/tunnels`) e localiza o túnel HTTPS exato redirecionando para a porta ativa do Storia.
2. Certifique-se de que não haja nenhum processo órfão antigo do `ngrok` rodando na porta `4040` em outro terminal ou aplicativo.
3. Se você possui um domínio estático gratuito do ngrok (`seu-nome.ngrok-free.app`), informe-o em **Configurações → Remoto (Túnel) → ngrok → Domínio estático**.
4. **Usando ChatGPT Web ou Claude Web?** Prefira **Cloudflare Tunnel** em vez de domínios gratuitos `*.ngrok-free.*`, pois o plano gratuito do ngrok injeta uma página HTML intersticial de aviso que bloqueia a descoberta de metadados OAuth 2.1 em conectores web de IA.

---

### Erro: `401 Unauthorized` ou `403 Forbidden` ao salvar API Keys ou configurações de túnel

**Sintoma:** Tentar salvar uma API key do Publer/Buffer/Metricool, configurar um aplicativo OAuth, alterar idioma ou iniciar/parar um túnel falha com `401` ou `403`.

**Causa:** **Isolamento Zero-Trust de Administração Local.** Alterações administrativas sensíveis são estritamente bloqueadas quando acessadas por um túnel remoto (`*.trycloudflare.com`, domínio Cloudflare personalizado ou `ngrok`), mesmo que você tenha um Bearer token válido ou cookie de sessão móvel.

**Solução:** Realize alterações de credenciais, OAuth e túneis diretamente no computador host usando:
- O **Aplicativo Desktop do Storia Studio**, OU
- `http://127.0.0.1:4310` / `http://localhost:5173` na máquina local.

---

## 2. Erros de publicação social e OAuth 2.0

### Erro: *"This platform/bridge requires an active public HTTPS tunnel"*

**Aplica-se a:** **Instagram Reels Nativo**, **Buffer GraphQL API** e **Metricool API**.

**Causa:** Essas APIs não aceitam caminhos de arquivos locais; seus servidores em nuvem precisam baixar o MP4 a partir de uma URL HTTPS acessível publicamente.

**Duas formas de resolver:**
1. **Opção 1 (Mais rápida — continuar usando Buffer / Metricool / IG Nativo):** Vá em **Configurações → Remoto (Túnel)**, inicie um **Cloudflare Tunnel** (Quick Tunnel ou Token Persistente) e clique em **Tentar novamente** no job que falhou em **Publicador → Fila**.
2. **Opção 2 (Sem precisar de túnel):** Conecte a **Publer API** em **Contas → Publer · Buffer · Metricool**. O Publer envia seu MP4 diretamente via upload binário multipart (`<= 200 MB`) sem exigir nenhum túnel.

---

### Erro: Google / YouTube `Error 403: access_denied`

**Causa:** Seu aplicativo OAuth do Google Cloud ainda está em status *Testing* *(Teste)* e seu endereço Gmail não está listado como testador aprovado.

**Solução:**
1. Abra o [Google Cloud Console](https://console.cloud.google.com/) → **Google Auth Platform → Audience** (ou *OAuth consent screen*).
2. Em **Test users** *(Usuários de teste)*, adicione exatamente o endereço Gmail com o qual você está fazendo login.
3. Salve e clique em **Conectar com OAuth** novamente no Storia Studio.

---

### Erro: YouTube `quotaExceeded` (HTTP 403)

**Causa:** A YouTube Data API v3 concede `10.000` unidades/dia para projetos novos, e cada upload de vídeo consome `1.600` unidades (~6 uploads/dia).

**Solução:**
- Aguarde a cota zerar à **00:00 no horário do Pacífico (PT)**, OU
- Mantenha o **Limite diário de postagens** da sua conta do YouTube configurado em `6` em **Contas** para que as Campanhas distribuam os envios com segurança ao longo dos dias, OU
- Envie um pedido gratuito de aumento de cota em Google Cloud Console → *YouTube Data API v3 → Quotas*.

---

### Erro: OAuth `redirect_uri_mismatch`

**Causa:** A Redirect URI enviada pelo Storia Studio não coincide exatamente (caractere por caractere) com a Redirect URI registrada no Google / Meta / TikTok / X / LinkedIn / Pinterest.

**Solução:**
1. Abra **Contas → OAuth 2.0 Nativo Direto** no Storia Studio e clique em **Copiar Redirect URI**.
2. Observe a diferença exata entre:
   - `http://localhost:5173/api/publisher/oauth/callback` *(Vite dev)*
   - `http://127.0.0.1:4310/api/publisher/oauth/callback` *(Desktop / servidor compilado)*
   - `https://<seu-dominio>/api/publisher/oauth/callback` *(Cloudflare Tunnel Persistente)*
3. Cole essa string **exata** (sem barra final, com `http` vs `https` exato e porta exata) no portal de desenvolvedores, salve e tente novamente.

---

### Erro: Meta / Instagram *"No linked Instagram Business account found"*

**Causa:** A Graph API oficial do Instagram só oferece suporte a contas **Profissionais (Business ou Creator)** que estejam **vinculadas a uma Página do Facebook**, e você precisa marcar as caixas tanto da Página quanto do Instagram na janela de login da Meta.

**Solução:**
1. No app móvel do Instagram, mude para uma **Conta Profissional** (*Empresarial/Business* ou *Criador de conteúdo/Creator*).
2. Vincule-a a uma **Página do Facebook** da qual você seja proprietário (*Página do Facebook → Configurações → Contas vinculadas → Instagram*).
3. No Storia Studio, clique em **Conectar com OAuth** novamente e clique em **Editar configurações anteriores** (*Edit previous settings*) no pop-up da Meta para garantir que **todas as Páginas e contas do Instagram** estejam marcadas.

---

### Erro: TikTok `unaudited_client_can_only_post_to_private_accounts`

**Causa:** O TikTok restringe aplicativos de desenvolvedor não auditados a publicar apenas vídeos privados (`SELF_ONLY`) até aprovar a auditoria da sua Content Posting API.

**Solução:**
- Defina a visibilidade da postagem como **Privada** enquanto testa seu app no TikTok Developer, OU
- Use a **Publer API** em **Contas → Publer · Buffer · Metricool** para publicar vídeos públicos no TikTok imediatamente sem esperar a revisão de app do TikTok.

---

### Erro: Conta aparece como `Expired` ou `Expiring soon`

**Solução:**
1. Abra **Contas** e clique em **Validar / Atualizar** no cartão da conta afetada.
2. Se o próprio refresh token tiver sido revogado (ou se um token Meta de 60 dias expirou sem novo login), clique em **Conectar com OAuth** (para contas nativas) ou **Sincronizar canais** (para Publer / Buffer / Metricool) para renovar a sessão sem perder os posts agendados.

---

## 3. Problemas no Editor, Capas de Projeto e Exportação FFmpeg

![Configurações do codificador FFmpeg GPU/CPU](../assets/screenshots/export-modal.png)
*Confira o encoder detectado (`Auto (h264_nvenc)` ou mude para CPU `libx264`), *workers* e `-16 LUFS` em **Exportar vídeo (`Ctrl + E`)**.*

### Cartões de projeto exibem um placeholder em vez de uma pré-visualização de capa

**Por quê:** Projetos existentes criados antes da adição das Pré-visualizações de Capa (ou criados via MCP sem abrir o Editor) ainda não têm um arquivo `cover.png` salvo.

**Solução:**
- Abra o projeto no **Editor** — o Storia Studio captura automaticamente um quadro nítido de capa via WebGL2 em poucos segundos.
- Ou clique em **Miniatura / Capa** na barra superior do Editor para gerar e personalizar explicitamente uma capa em `9:16`, `16:9` ou `1:1`.

---

### Falha na exportação FFmpeg ou erros de codificador GPU (`NVENC` / `VideoToolbox` / `VAAPI`)

**Solução:**
1. Confirme se o FFmpeg está instalado e no seu `PATH`: execute `ffmpeg -version` no terminal.
2. Em **Exportar MP4 (`Ctrl + E`)**, deixe o **Codificador** em **Auto** (ou selecione explicitamente **CPU `libx264`** se o driver da GPU estiver desatualizado ou se você estiver dentro de uma máquina virtual).
3. Se o Playwright Chromium estiver ausente para exportação 1:1 headless, execute:
   ```bash
   npx playwright install chromium
   ```

---

### Áudio importado não toca no macOS (`.ogg`, `.opus`, `.aiff`, `.caf`)

O Storia Studio detecta automaticamente formatos de áudio incompatíveis com WebKit e os transcodifica para `WAV 48 kHz estéreo` na importação usando FFmpeg. Se um arquivo antigo não reproduzir, confirme que o `ffmpeg` está instalado (`brew install ffmpeg`) e importe o clipe novamente na aba **Áudio**.

---

## 4. Problemas de conexão com IA e MCP

![Verificação do token Bearer e endpoint /mcp](../assets/screenshots/settings-network.png)
*Verifique `/mcp` habilitado e copie ou rotacione seu token `storia_mcp_...` em **Ajustes › Rede local (LAN)**.*

### Cliente de IA retorna `401 Unauthorized` em `/mcp`

**Solução:**
1. Abra **Configurações → Rede Local (LAN)** e copie o **Token de Segurança MCP** atual (`storia_mcp_...`).
2. Verifique se o cabeçalho do seu cliente usa exatamente o formato:
   ```text
   Authorization: Bearer storia_mcp_...
   ```
3. Se você regenerou o token, atualize a configuração do seu cliente de IA (`claude mcp`, `opencode.json`, `mcp_config.json` ou `~/.codex/config.toml`) e reinicie o cliente.

---

### Conector Web de IA (ChatGPT / Claude Web / Gemini) não consegue acessar `/mcp`

**Checklist:**
1. **Habilitar endpoint remoto `/mcp` (Streamable HTTP)** está **ATIVADO** em **Configurações → Rede Local (LAN)**.
2. O **Cloudflare Tunnel** está **Em execução** (evite domínios gratuitos `*.ngrok-free.*` para conectores web).
3. Se estiver usando um **Cloudflare Tunnel Persistente**, confirme que a Service URL no Cloudflare Dashboard está definida como `http://127.0.0.1:4310` (veja a Seção 1 acima).
4. Cole a URL completa terminando em **`/mcp`** (por exemplo, `https://sta.miraku.app/mcp`).

---

## 5. Problemas com a Suíte TTS e o Hub de Modelos (BETA)

![Diagnóstico de hardware no TTS Model Hub](../assets/screenshots/tts-model-hub.png)
*Confira GPU/VRAM, build do `PyTorch` (`+cpu` vs CUDA), `FFmpeg`/`eSpeak` e selos de compatibilidade em **Ajustes › TTS Model Hub**.*

### Um repositório aparece como *Incompatível* (`.gguf` ou sem `config.json` na raiz)

**Causa:** Repositórios empacotados para motores C++ externos (como pacotes `.gguf` do `audio.cpp` ou `tts.cpp`) ou pesos avulsos sem `config.json` do Transformers na raiz não podem ser executados diretamente pelo motor Python local do Storia Studio.

**Solução:** Instale modelos em **Configurações › Hub de Modelos TTS › Recomendados** (como `hexgrad/Kokoro-82M`, `facebook/mms-tts-spa`, `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice` ou `ResembleAI/chatterbox`) ou use **ONNX Rápido** (`Piper` / `Kokoro-82M`).

---

### Um modelo neural aparece como *Ajustado* mesmo com GPU NVIDIA

**Causa:** Seu ambiente Python possui `torch` compilado apenas para CPU (`torch ...+cpu`) em vez da versão com CUDA, fazendo os modelos PyTorch rodarem na CPU.

**Solução:**
- Instale a versão do PyTorch com suporte CUDA compatível com seu driver NVIDIA no ambiente Python, OU
- Use motores **ONNX** (**Kokoro-82M ONNX**, **Piper ONNX**) ou **Edge-TTS (`$0`)**, que sintetizam em milissegundos sem precisar de PyTorch CUDA.

---

### Modelo Gated do Hugging Face falha com `HTTP 401` / `403`

**Solução:**
1. Abra a página do modelo no Hugging Face e aceite os termos da licença.
2. Crie um token de leitura (**Read**) em [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens).
3. Em **Configurações › Hub de Modelos TTS**, clique em **Conectar Hugging Face**, cole seu token `hf_...` e clique em **Salvar e verificar**.

---

### Instalar ou remover runtimes Python TTS

Abra **Configurações › Hub de Modelos TTS › Runtimes** para **Instalar** ou **Remover** motores individuais (`edge-tts`, `piper-tts`, `kokoro-onnx`, `transformers`, `qwen-tts`, `chatterbox-tts`, `parler-tts`, `kittentts`, `f5-tts`) em 1 clique sem remover pacotes compartilhados como `torch` ou `numpy`. Veja **[Suíte TTS e Hub de Modelos](./tts-and-model-hub.md)**.

---

## 6. Idioma, backups e recuperação segura

![Seletor de idioma e tema](../assets/screenshots/settings-interface.png)
*Alterne entre **English**, **Español**, **Português** e **Français** e tema escuro/claro em **Ajustes › Interface e idioma**.*

### Alterando o idioma (Suporte 100% multilíngue)
O Storia Studio é **100% localizado** em **English (`en`)**, **Español (`es`)**, **Português (`pt`)** e **Français (`fr`)** — incluindo Workspace Shell, Editor, Auto Publisher, Calendário, Análises, Contas, Bandeja do Desktop e Documentação. Alterne a qualquer momento pelo **seletor de idioma** na barra superior ou em **Configurações → Interface e Idioma**.

### O que fazer backup antes de trocar de computador
Faça backup destes três locais juntos:

| Item | Localização padrão | Finalidade |
|---|---|---|
| **Projetos e Exportações** | `<dataDir>/projects/` | Todos os arquivos `project.json`, assets, capas e MP4s exportados |
| **Banco de dados do Publisher** | `<modelsDir>/config/publisher.db` | Contas conectadas, calendário, campanhas, fila e analytics |
| **Chave mestra de criptografia** | `~/.storia-studio/.vault.key` | **Obrigatória** para descriptografar API keys e tokens OAuth salvos em `publisher.db` e `connectivity.json` |

::: danger Mantenha `.vault.key` privada e com backup seguro
- **Nunca faça commit nem compartilhe `~/.storia-studio/.vault.key`** — ela descriptografa suas API keys locais e tokens OAuth.
- Se você copiar `publisher.db` para outro computador **sem** `.vault.key`, os tokens salvos anteriormente não poderão ser descriptografados e você precisará apenas reinserir suas API keys / reconectar suas contas OAuth.
:::

---

## 7. Ainda precisa de ajuda?

- **Suporte da Comunidade (Discord):** Entre no nosso servidor oficial em [discord.gg/ahJM3hyFWr](https://discord.gg/ahJM3hyFWr) e compartilhe a saída de `pnpm doctor` junto com qualquer linha de erro de **Configurações → Remoto (Túnel)** ou **Publicador → Fila**.
- **Relato de bugs:** Abra uma issue no GitHub informando seu sistema operacional, versão do Storia Studio, passos para reproduzir e logs higienizados *(nunca cole API keys nem `.vault.key`!)*.

---

[← Guia de contas sociais](./social-accounts-guide.md) · [Tutorial MCP →](./mcp-tutorial.md)
