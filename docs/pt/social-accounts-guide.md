# Guia de conexão de contas sociais (Publer, Buffer, Metricool e OAuth 2.0 Nativo)

O Storia Studio oferece **duas formas reais e prontas para produção** de conectar suas contas sociais e publicar vídeos no **YouTube Shorts**, **TikTok**, **Instagram Reels**, **Facebook Reels**, **X (Twitter) Video**, **LinkedIn Video** e **Pinterest Video**:

1. **Pontes Multiplataforma (Publer, Buffer ou Metricool)** — conecte **todas as 7 redes sociais em menos de 2 minutos** usando **1 única API Key**, sem precisar de **nenhuma revisão de aplicativo de desenvolvedor**.
2. **OAuth 2.0 Nativo Direto** — conecte-se diretamente à API oficial de cada plataforma (Google/YouTube, TikTok, Meta/Instagram/Facebook, X, LinkedIn, Pinterest) com **zero intermediários de terceiros**.

Você pode até **combinar os dois métodos** (por exemplo, publicar no YouTube Shorts nativamente via Google OAuth enquanto publica no TikTok, Instagram Reels e X pelo Publer).

---

## 1. Qual método de conexão você deve escolher?

| Método | Tempo de configuração | Exige revisão de app? | Upload direto de MP4? | Precisa de Cloudflare Tunnel? | Ideal para |
|---|---|---|---|---|---|
| **Publer API** ⭐ *Recomendado* | **~2 minutos** | **Não** | **Sim** (binário direto até 200 MB) | **Não** | Publicação multiplataforma *local-first* mais rápida, sem configurar túnel |
| **Buffer GraphQL API** | **~3 minutos** | **Não** | URL temporária (*Staged URL*) | **Sim** | Criadores e equipes que já gerenciam filas no Buffer |
| **Metricool API** | **~3 minutos** | **Não** | URL temporária (*Staged URL*) | **Sim** | Agências e criadores multimarcas que usam as métricas do Metricool |
| **OAuth 2.0 Nativo Direto** | **15–45 min / rede** | Varia por rede *(TikTok e Meta exigem revisão para apps públicos)* | Sim *(exceto Instagram Reels)* | Apenas para **Instagram Reels** | Máximo controle direto, miniaturas personalizadas, analytics nativo e zero taxas de terceiros |

::: warning Desktop local obrigatório por segurança
Como o Storia Studio segue o princípio de **Isolamento Zero-Trust de Administração Local**, salvar API keys, configurar aplicativos OAuth, sincronizar canais de pontes e desconectar contas **precisa ser feito diretamente no seu computador local** (`http://localhost:5173`, `http://127.0.0.1:4310` ou aplicativo Desktop). Requisições via túnel remoto para endpoints de credenciais são estritamente bloqueadas (`401` / `403`).
:::

---

## 2. Opção A — Pontes Multiplataforma (1 API Key → Todas as 7 redes)

![Central de Contas Sociais com Publer, Buffer, Metricool e OAuth 2.0](../assets/screenshots/social-accounts.png)
*A **Central de Contas Sociais** reúne as pontes **Publer · Buffer · Metricool**, a aba **OAuth 2.0 Nativo Direto**, cofre `AES-256-GCM` ativo e contas conectadas *(contas sandbox de exemplo)*.*

Abra **Contas** na barra lateral esquerda do Storia Studio e selecione a aba **Publer · Buffer · Metricool**.

---

### A1. Publer API (Recomendado — Sem necessidade de túnel)

**Por que o Publer é a opção mais fácil para o Storia Studio:** a API REST v1 oficial do Publer aceita **uploads binários diretos multipart de MP4 de até 200 MB** (`POST /api/v1/media`), permitindo que sua máquina local envie os vídeos finalizados diretamente para o Publer sem expor nenhum túnel público.

#### Configuração passo a passo
1. Faça login no [Publer](https://app.publer.com) e conecte suas contas sociais dentro do Publer (YouTube, TikTok, Instagram, Facebook, X, LinkedIn, Pinterest).
2. Abra as **Configurações de API do Publer**: [https://app.publer.com/settings#api](https://app.publer.com/settings#api) *(requer plano Publer Business ou plano com API habilitada)*.
3. Gere uma nova **API Key** e copie-a.
4. *(Opcional)* Copie seu **Workspace ID** caso gerencie vários espaços de trabalho no Publer. Se deixar em branco, o Storia Studio seleciona automaticamente seu workspace principal via `GET /api/v1/workspaces`.
5. No Storia Studio, acesse **Contas → Publer · Buffer · Metricool → Publer API**:
   - Cole sua **API Key**.
   - *(Opcional)* Cole seu **Workspace ID**.
   - Clique em **Salvar e sincronizar canais** (*Save & Sync Channels*).
6. O Storia Studio criptografa a chave com **AES-256-GCM**, conecta-se a `https://app.publer.com/api/v1`, importa automaticamente todos os canais sociais compatíveis e os exibe na lista de **Contas Conectadas** com o selo `Publer`.

#### Como funciona a publicação com o Publer
- Quando você publica ou agenda um vídeo em uma conta sincronizada pelo Publer, o Storia Studio envia o MP4 exportado diretamente para `POST /api/v1/media`, cria o post em `POST /api/v1/posts/schedule/publish` (imediato) ou `POST /api/v1/posts/schedule` (agendado) e consulta `GET /api/v1/job_status/{job_id}` até o Publer confirmar a entrega.

---

### A2. Buffer GraphQL API

O Storia Studio integra-se à **API GraphQL** oficial do Buffer (`https://api.buffer.com`).

#### Pré-requisitos
- Uma conta do **Buffer** com seus canais sociais conectados.
- Um **túnel HTTPS público ativo** no Storia Studio (**Configurações → Remoto (Túnel) → Cloudflare Tunnel**), pois o Buffer baixa os vídeos a partir da URL temporária do Storia Studio (`/api/publisher/media-stage/:token.mp4`).

#### Configuração passo a passo
1. Abra as **Preferências de API do Buffer**: [https://publish.buffer.com/preferences/api](https://publish.buffer.com/preferences/api).
2. Gere uma nova **Personal API Key** e copie-a.
3. No Storia Studio, abra **Contas → Publer · Buffer · Metricool → Buffer GraphQL API**:
   - Cole sua **API Key**.
   - *(Opcional)* Informe seu **Organization ID** se você pertence a múltiplas organizações no Buffer (caso contrário, o Storia descobre automaticamente sua primeira organização via `GetOrganizations`).
   - Clique em **Salvar e sincronizar canais**.
4. O Storia Studio consulta `GetChannels` e importa todos os canais conectados de YouTube, TikTok, Instagram, Facebook, X, LinkedIn e Pinterest.
5. Antes de publicar vídeos em contas do Buffer, certifique-se de que o **Cloudflare Tunnel** esteja em execução em **Configurações → Remoto (Túnel)** para que os servidores do Buffer consigam baixar o arquivo MP4 temporário com segurança.

---

### A3. Metricool API

O Storia Studio integra-se à **API REST v2 do Metricool** (`https://app.metricool.com/api`), ideal para agências multimarcas e criadores que já utilizam o Metricool.

#### Pré-requisitos
- Um plano **Metricool** com acesso à API habilitado *(Advanced / Custom)*.
- Um **Cloudflare Tunnel ativo** no Storia Studio (**Configurações → Remoto (Túnel)**) para que o Metricool possa ingerir sua URL MP4 temporária na CDN dele.

#### Configuração passo a passo
1. Abra as **Configurações de API do Metricool**: [https://app.metricool.com/evolution/settings/api](https://app.metricool.com/evolution/settings/api).
2. Copie seu **User Token** (`X-Mc-Auth`).
3. *(Opcional)* Anote seu **User ID** e **Blog ID** (ID da marca) pela URL do Metricool (`?userId=...&blogId=...`). Se deixar em branco, o Storia Studio descobre automaticamente todas as suas marcas do Metricool e redes sociais vinculadas via `GET /admin/simpleProfiles`.
4. No Storia Studio, abra **Contas → Publer · Buffer · Metricool → Metricool API**:
   - Cole seu **API Token** (e opcionalmente `User ID` / `Blog ID`).
   - Clique em **Salvar e sincronizar canais**.
5. Ao publicar, o Storia Studio normaliza a URL temporária do MP4 pela CDN do Metricool (`GET /actions/normalize/image/url`) e agenda ou publica imediatamente via `POST /v2/scheduler/posts` com os payloads específicos de cada rede (`instagramData`, `youtubeData`, `tiktokData`, `facebookData`).

---

## 3. Opção B — OAuth 2.0 Nativo Direto (Passo a passo por plataforma)

Se você deseja **publicação 100% direta** sem nenhum middleware de terceiros, mude para a aba **OAuth 2.0 Nativo Direto** dentro de **Contas**.

### Importante: Redirect URI exata

Todo portal de desenvolvedores OAuth 2.0 solicita uma **Authorized Redirect URI** (URI de redirecionamento autorizada). Clique em **Copiar Redirect URI** dentro da aba **Contas → OAuth 2.0 Nativo Direto** no Storia Studio para copiar o valor exato da sua instalação:

| Como você abre o Storia Studio | Redirect URI exata a registrar |
|---|---|
| **App Desktop / Servidor Local (padrão)** | `http://127.0.0.1:4310/api/publisher/oauth/callback` *(ou `http://localhost:4310/api/publisher/oauth/callback`)* |
| **Modo Desenvolvimento (`pnpm dev`)** | `http://localhost:5173/api/publisher/oauth/callback` |
| **Cloudflare Tunnel Persistente** *(exigido por portais somente HTTPS como TikTok/Meta se localhost não for aceito)* | `https://<seu-dominio>/api/publisher/oauth/callback` *(ex.: `https://sta.miraku.app/api/publisher/oauth/callback`)* |

::: tip Registre múltiplas Redirect URIs
A maioria dos portais de desenvolvedores (Google, Meta, X, LinkedIn, Pinterest) permite cadastrar **mais de uma** Redirect URI. Adicionar tanto sua URL local (`http://localhost:5173/api/publisher/oauth/callback` / `http://127.0.0.1:4310/api/publisher/oauth/callback`) **quanto** seu domínio Cloudflare persistente evita erros de `redirect_uri_mismatch`.
:::

---

### B1. YouTube Shorts (Google Cloud Console)

**Recursos:** descoberta de múltiplos canais, upload direto retomável de MP4 (sem precisar de túnel), otimização automática de `#Shorts`, envio de miniatura personalizada (`thumbnails/set`), agendamento nativo e YouTube Analytics ao vivo.

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/) e crie (ou selecione) um projeto (por exemplo, `Storia Studio Publisher`).
2. Abra **APIs & Services → Library** *(APIs e serviços → Biblioteca)* e ative **ambas**:
   - **YouTube Data API v3**
   - **YouTube Analytics API**
3. Abra **Google Auth Platform → Audience / OAuth Consent Screen** *(Tela de permissão OAuth)*:
   - Escolha **External** *(Externo)* (ou *Internal* para Google Workspace).
   - Preencha o nome do app (`Storia Studio`) e seu e-mail de suporte.
   - Em **Test users** *(Usuários de teste)*, clique em **Add Users** e adicione **todos os endereços Gmail** que possuem os canais do YouTube que você deseja conectar.

   ::: warning Não pule os Usuários de teste!
   Enquanto o seu app do Google estiver em modo *Testing* *(Teste)*, apenas contas Gmail listadas em **Test users** podem autorizar o login. Sem se adicionar à lista, o Google retorna `Error 403: access_denied`.
   :::
4. Abra **APIs & Services → Credentials → Create Credentials → OAuth client ID** *(Credenciais → Criar credenciais → ID do cliente OAuth)*:
   - Tipo de aplicativo: **Web application** *(Aplicativo da Web)*.
   - **Authorized redirect URIs**: cole a Redirect URI copiada do Storia Studio.
   - Clique em **Create** e copie o **Client ID** e o **Client Secret**.
5. No Storia Studio → **Contas → OAuth 2.0 Nativo Direto**:
   - Selecione **YouTube Shorts**.
   - Cole o **Client ID** e o **Client Secret** → clique em **Salvar App OAuth**.
   - Clique em **Conectar com OAuth**.
6. Aprove os escopos solicitados no pop-up do Google:
   - `youtube.upload`
   - `youtube.readonly`
   - `yt-analytics.readonly`
7. O pop-up fecha automaticamente e o Storia Studio importa **todos os canais do YouTube** gerenciados por aquela conta Google!

::: info Dica sobre cota do YouTube
Novos projetos no Google Cloud recebem **10.000 unidades de API/dia** por padrão. Um upload de vídeo consome `1.600` unidades (**~6 envios/dia**). O Storia Studio define o limite diário padrão do YouTube em `6` posts/dia para proteger sua cota. Você pode solicitar um aumento gratuito de cota no Google Cloud caso publique com mais frequência.
:::

---

### B2. TikTok (TikTok for Developers)

**Recursos:** upload binário direto com **streaming multi-chunk automático** (blocos de 10 MB para vídeos > 64 MB), vídeos de até 10 minutos, sem precisar de túnel público.

1. Acesse [TikTok for Developers](https://developers.tiktok.com/) e crie um aplicativo.
2. Adicione estes produtos ao seu app:
   - **Login Kit**
   - **Content Posting API** *(ative o Direct Post)*
3. Configure a plataforma **Web**:
   - Adicione sua **Redirect URI** (observação: o TikTok frequentemente exige uma Redirect URI `https://` — use a URL do seu Cloudflare Tunnel persistente, como `https://sta.miraku.app/api/publisher/oauth/callback`, se `http://localhost` for rejeitado).
4. Ative os seguintes escopos:
   - `user.info.basic`
   - `video.publish`
   - `video.upload`
   - `video.list`
5. Copie sua **Client Key** (cole em *Client ID*) e seu **Client Secret**.
6. No Storia Studio → **Contas → OAuth 2.0 Nativo Direto → TikTok**:
   - Salve a **Client Key** + **Client Secret** e clique em **Conectar com OAuth**.

::: warning Sandbox do TikTok vs. Publicação pública
Até que o TikTok aprove a auditoria da sua **Content Posting API**, o TikTok só permite que aplicativos não auditados publiquem com visibilidade **Privada (`SELF_ONLY`)** em contas de teste. Para publicar publicamente de imediato sem aguardar a revisão do TikTok, utilize a **Publer API** (Opção A1).
:::

---

### B3. Instagram Reels e Facebook Reels (Meta for Developers)

**Recursos:** troca automática por **token de longa duração de 60 dias** (`fb_exchange_token`), descoberta automática de **múltiplas Páginas do Facebook** (com Page Access Tokens dedicados) e todas as **contas Instagram Business/Creator vinculadas**.

#### Pré-requisito: Vincular o Instagram a uma Página do Facebook
Antes de conectar o Instagram Reels nativamente, a Meta exige:
1. Sua conta do Instagram deve ser uma **Conta Profissional** (**Empresarial/Business** ou **Criador de conteúdo/Creator** — altere no aplicativo móvel do Instagram em *Configurações → Tipo de conta e ferramentas*).
2. Sua conta do Instagram deve estar **vinculada a uma Página do Facebook** onde seu perfil do Facebook tenha controle total (*Página do Facebook → Configurações → Contas vinculadas → Instagram*).

#### Configuração passo a passo do Meta App
1. Acesse [Meta for Developers](https://developers.facebook.com/apps/) → **Criar aplicativo** (*Create App*).
2. Escolha **Outro → Negócios** (*Other → Business*) (ou selecione *Gerenciar mensagens e conteúdo no Instagram/Facebook*).
3. Adicione os produtos **Login do Facebook para Empresas** (*Facebook Login for Business*) e **Instagram Graph API**.
4. Em **Facebook Login for Business → Settings** *(Configurações)*:
   - Adicione sua Redirect URI em **URIs de redirecionamento do OAuth válidos** (*Valid OAuth Redirect URIs*) (a Meta exige `https://` para domínios fora de localhost; `http://localhost:5173/api/publisher/oauth/callback` funciona em Modo de Desenvolvimento, ou use sua URL HTTPS persistente do Cloudflare).
5. Em **Configurações do app → Básico** (*App Settings → Basic*), copie o **ID do aplicativo** (*App ID* — cole em *Client ID*) e a **Chave secreta do aplicativo** (*App Secret* — cole em *Client Secret*).
6. Permissões necessárias solicitadas no login:
   - **Instagram Reels:** `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`
   - **Facebook Reels:** `pages_manage_posts`, `pages_read_engagement`, `pages_show_list`
7. No Storia Studio → **Contas → OAuth 2.0 Nativo Direto**:
   - Selecione **Instagram Reels** (ou **Facebook Reels**).
   - Cole o **App ID** e o **App Secret** → **Salvar App OAuth** → **Conectar com OAuth**.
   - No pop-up da Meta, **marque todas as Páginas do Facebook e contas do Instagram** que deseja que o Storia Studio gerencie.
8. O Storia Studio troca o token de curta duração por um **token de 60 dias** e cria automaticamente uma conta conectada para cada Página / conta Instagram Business descoberta.

::: warning Instagram Reels exige Cloudflare Tunnel
A Instagram Graph API da Meta (`POST /{ig-user-id}/media`) busca o MP4 do Reel em uma URL HTTPS em vez de aceitar upload binário direto. Antes de publicar um Instagram Reel nativamente, inicie o **Cloudflare Tunnel** em **Configurações → Remoto (Túnel)**. O Storia Studio gera automaticamente uma URL assinada com expiração (`/api/publisher/media-stage/:token.mp4`) com suporte a `HEAD` e `Range 206` para o crawler da Meta. *(O Facebook Reels faz upload direto sem precisar de túnel.)*
:::

---

### B4. X (Twitter) Video

1. Abra o [X Developer Portal](https://developer.x.com/en/portal/dashboard) e selecione seu Projeto e App.
2. Em **User authentication settings → Set up**:
   - App permissions: **Read and write** *(Leitura e escrita)*.
   - Type of App: **Web App, Automated App or Bot (Confidential client)**.
   - Callback URI / Redirect URL: cole a Redirect URI copiada do Storia Studio.
   - Website URL: seu site ou a URL do seu túnel persistente.
3. Copie seu **OAuth 2.0 Client ID** e **Client Secret**.
4. Escopos obrigatórios (solicitados automaticamente pelo Storia): `tweet.read`, `tweet.write`, `users.read`, `offline.access`.
5. Salve em **Contas → OAuth 2.0 Nativo Direto → X Video** e clique em **Conectar com OAuth**.

---

### B5. LinkedIn Video

1. Acesse [LinkedIn Developers](https://www.linkedin.com/developers/apps) → **Create app**.
2. Na aba **Products**, solicite acesso a:
   - **Share on LinkedIn**
   - **Sign In with LinkedIn using OpenID Connect**
3. Na aba **Auth**:
   - Adicione sua Redirect URI em **Authorized redirect URLs for your app**.
   - Copie o **Client ID** e o **Primary Client Secret**.
4. Escopos obrigatórios: `w_member_social`, `r_liteprofile`, `r_organization_social`.
5. Salve em **Contas → OAuth 2.0 Nativo Direto → LinkedIn Video** e clique em **Conectar com OAuth**.

---

### B6. Pinterest Video

1. Abra [Pinterest Developers](https://developers.pinterest.com/apps/) → **Connect app**.
2. Em **Redirect URIs**, adicione a Redirect URI copiada do Storia Studio.
3. Copie seu **App ID** (cole em *Client ID*) e **App secret key** (cole em *Client Secret*).
4. Escopos obrigatórios: `boards:read`, `pins:read`, `pins:write`, `user_accounts:read`.
5. Salve em **Contas → OAuth 2.0 Nativo Direto → Pinterest Video** e clique em **Conectar com OAuth**.

---

## 4. Variáveis de ambiente para usuários avançados (Opcional)

Em vez de informar os Client IDs/Secrets de OAuth pela interface, você pode fornecê-los via variáveis de ambiente ao iniciar o Storia Studio:

| Plataforma | Variável Client ID | Variável Client Secret |
|---|---|---|
| **YouTube Shorts** | `STORIA_YOUTUBE_CLIENT_ID` | `STORIA_YOUTUBE_CLIENT_SECRET` |
| **TikTok** | `STORIA_TIKTOK_CLIENT_ID` | `STORIA_TIKTOK_CLIENT_SECRET` |
| **Instagram e Facebook Reels** | `STORIA_META_CLIENT_ID` | `STORIA_META_CLIENT_SECRET` |
| **X (Twitter) Video** | `STORIA_X_CLIENT_ID` | `STORIA_X_CLIENT_SECRET` |
| **LinkedIn Video** | `STORIA_LINKEDIN_CLIENT_ID` | `STORIA_LINKEDIN_CLIENT_SECRET` |
| **Pinterest Video** | `STORIA_PINTEREST_CLIENT_ID` | `STORIA_PINTEREST_CLIENT_SECRET` |

---

## 5. Token manual e modo de teste Sandbox

Na parte inferior de **Contas → OAuth 2.0 Nativo Direto**, há uma seção recolhível discreta chamada **Token de acesso manual / Sandbox local**:

- **Modo Sandbox:** cria uma conta local simulada para você testar Modelos de Exportação, Metadados com IA, Calendário de Conteúdo, Campanhas Automatizadas e prompts MCP **sem publicar nada publicamente** para seguidores reais.
- **Token de acesso manual:** permite que usuários avançados colem um access token pré-gerado (por exemplo, do Meta Graph API Explorer) diretamente no cofre criptografado `AES-256-GCM`.

---

## 6. Saúde das contas, renovação de tokens e criptografia

- **Criptografia AES-256-GCM:** cada API key, OAuth Client Secret, Access Token e Refresh Token é criptografado antes de gravar no `publisher.db` usando sua chave local de 256 bits (`~/.storia-studio/.vault.key`). Segredos em texto plano nunca aparecem no disco, nos logs ou nas respostas REST.
- **Renovação automática de tokens:** antes de cada upload, o Storia Studio verifica a data de expiração e renova automaticamente tokens OAuth2 com trava de concorrência (*concurrency lock*) para que jobs paralelos nunca invalidem uns aos outros.
- **Indicadores de status:**
  - `Connected` *(Conectada)* — saudável e pronta para publicar.
  - `Expiring soon` *(Expirando em breve)* — o token expira em menos de 48 horas; clique em **Validar / Atualizar** ou reconecte.
  - `Expired` / `Error` *(Expirada / Erro)* — verifique o aviso de erro detalhado e clique em **Validar / Atualizar** ou autorize novamente.
- **Desconexão segura:** ao excluir uma ponte, você escolhe se também deseja remover os canais sincronizados por ela; desconectar qualquer conta apaga suas credenciais criptografadas imediatamente.

---

[← Guia do Auto Publisher](./auto-publisher.md) · [Próximo: Central de ajuda e solução de problemas →](./troubleshooting.md)
