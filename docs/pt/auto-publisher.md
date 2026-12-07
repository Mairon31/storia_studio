# Auto Publisher, Calendário de Conteúdo, Campanhas e Analytics

O **Storia Studio Auto Publisher** é uma suíte completa e *local-first* de publicação em redes sociais integrada nativamente ao Storia Studio. Ele conecta seus projetos de animação finalizados diretamente ao **YouTube Shorts**, **TikTok**, **Instagram Reels**, **Facebook Reels**, **X (Twitter) Video**, **LinkedIn Video** e **Pinterest Video** — com exportações FFmpeg otimizadas por plataforma, geração de metadados com IA, Calendário de Conteúdo com arrastar e soltar, Campanhas de vários dias, Analytics pós-publicação e automação completa por IA via **9 ferramentas MCP**.

::: tip Primeira vez configurando contas sociais?
Se você ainda não conectou seus canais sociais, siga primeiro o nosso **[Guia de conexão de contas sociais](./social-accounts-guide.md)** passo a passo. Você pode conectar todas as 7 plataformas em menos de 2 minutos usando **Publer**, **Buffer** ou **Metricool**, ou configurar aplicativos **OAuth 2.0 Nativo Direto** sem nenhum intermediário de terceiros.
:::

---

## 1. Navegação unificada do espaço de trabalho

![Painel de projetos com capas WebGL2](../assets/screenshots/home-dashboard.png)
*Tela **Projetos** com capas WebGL2 automáticas, selos de status, filtros de proporção e menu lateral de distribuição.*

O Storia Studio separa a gestão de projetos da edição sem distrações:

- **Barra lateral minimalista do espaço de trabalho** — visível em todas as telas de gerenciamento:
  - **Projetos** — navegue pelos seus projetos com **Pré-visualizações automáticas de capa via WebGL2**, filtros de proporção (`9:16`, `16:9`, `1:1`), modelos rápidos e importação/exportação `.storia`.
  - **Editor** — abre o editor não linear em tela cheia (**a barra lateral oculta-se automaticamente** para que 100% da tela fique dedicada ao viewport, inspetor e linha do tempo).
  - **Assets** — biblioteca centralizada para mídia do projeto, áudios do usuário e Kits de Marca (Brand Kits).
  - **IA e MCP** — configuração em 1 clique para Claude Code, ChatGPT, Gemini, Codex, OpenCode e Google Antigravity.
  - **Publicador** — compositor rápido de publicação, fila de jobs persistente, modelos de exportação e histórico de publicações.
  - **Calendário** — planejador diário, semanal e mensal com reagendamento por arrastar e soltar e AI Smart Scheduler.
  - **Análises** — métricas de crescimento multiplataforma, gráficos de retenção/CTR/engajamento, melhores vídeos e exportação em CSV/JSON.
  - **Contas** — central segura de contas com criptografia `AES-256-GCM` para pontes **Publer / Buffer / Metricool** e **OAuth 2.0 Nativo**.

### Pré-visualizações automáticas de capa do projeto

Cada cartão de projeto em **Projetos** exibe automaticamente uma capa visual nítida:

1. **Captura automática via WebGL2:** enquanto você trabalha no Editor, o Storia Studio captura um quadro limpo em alta resolução diretamente do viewport WebGL2 (`POST /api/projects/:id/cover`) e o armazena junto ao projeto.
2. **Renderização sob demanda no servidor:** se um projeto foi criado via MCP ou ainda não foi aberto, você pode renderizar um quadro de capa diretamente (`POST /api/projects/:id/cover/render`) ou usar o gerador **Miniatura / Capa** na barra superior do Editor.

---

## 2. Fluxo de publicação ponta a ponta

![Auto Publisher, campanhas e fila de publicação](../assets/screenshots/publisher-overview.png)
*Tela **Publisher**: seleção de projeto, contas de destino, modelos FFmpeg, metadados IA, **Campanhas automatizadas** e **Fila de publicação**.*

Quando um projeto fica pronto (ou seu status muda para **Concluído**), o Auto Publisher executa um pipeline local confiável em 7 etapas:

1. **Detecção de conclusão:** o Storia Studio detecta projetos concluídos automaticamente e os disponibiliza imediatamente no Publicador, Calendário e Criador de Campanhas.
2. **Exportação FFmpeg otimizada por plataforma:** gera exatamente a proporção, resolução, taxa de bits e masterização de loudness `-16 LUFS` exigidas por cada rede de destino usando seus **Modelos de Exportação** reutilizáveis.
3. **Geração de metadados com IA:** cria **Títulos**, **Legendas**, **Descrições**, **Hashtags**, **Palavras-chave** e **CTAs** sob medida para cada plataforma (por exemplo, ganchos diretos para TikTok, títulos focados em SEO para YouTube Shorts e legendas narrativas para Instagram Reels).
4. **Fila de publicação (SQLite WAL):** enfileira cada conta de destino como um job durável (`pending` → `scheduled` → `publishing` → `published`), evitando envios duplicados e respeitando limites diários por conta.
5. **Entrega imediata ou agendada:** publica na hora, em uma data/horário exatos ou no melhor horário de engajamento escolhido pelo **AI Smart Scheduler**.
6. **Entrega confiável e retentativas:** faz o envio pela sua ponte **Publer / Buffer / Metricool** configurada ou pelo **adaptador OAuth 2.0 Nativo**, com retentativas automáticas por *exponential backoff* e logs detalhados de erro caso ocorra alguma falha temporária de rede.
7. **Analytics pós-publicação:** coleta métricas de desempenho após a publicação e retroalimenta o Smart Scheduler e o painel de Análises.

---

## 3. Plataformas suportadas e limites técnicos

O Auto Publisher valida automaticamente duração, tamanho de arquivo, contagem de caracteres e limites de hashtags antes de fazer o upload:

| Plataforma | Proporção padrão | Duração máx. | Tamanho máx. | Título / Legenda máx. | Hashtags máx. | Limite diário padrão | Precisa de túnel público? |
|---|---|---:|---:|---:|---:|---:|---|
| **YouTube Shorts** | `9:16` | `180 s` (3 min) | `2.048 MB` | `100` / `5.000` | `15` | `6` | Não (Upload Direto Retomável) |
| **TikTok** | `9:16` | `600 s` (10 min) | `4.096 MB` | `150` / `2.200` | `10` | `10` | Não (Multi-Chunk Direto) |
| **Instagram Reels** | `9:16` | `90 s` | `1.024 MB` | `120` / `2.200` | `20` | `25` | **Sim** (Nativo) / **Não** (via Publer) |
| **Facebook Reels** | `9:16` | `90 s` | `1.024 MB` | `120` / `2.200` | `12` | `25` | Não (Binário Direto) |
| **X (Twitter) Video** | `9:16` / `16:9` | `140 s` | `512 MB` | `280` / `280` | `4` | `20` | Não (Chunked Direto) |
| **LinkedIn Video** | `9:16` / `16:9` | `600 s` | `2.048 MB` | `200` / `3.000` | `5` | `10` | Não (Binário Direto) |
| **Pinterest Video** | `9:16` | `300 s` | `2.048 MB` | `100` / `500` | `8` | `20` | Não (Upload Direto) |

::: info Quando um Cloudflare Tunnel é obrigatório?
- **Nunca é obrigatório** para **Publer API** (o Publer recebe o MP4 diretamente via upload multipart de até 200 MB), **YouTube Shorts Nativo**, **TikTok Nativo**, **Facebook Reels Nativo**, **X Nativo**, **LinkedIn Nativo** ou **Pinterest Nativo**.
- **É obrigatório** ao publicar vídeos pelo **Instagram Reels Nativo**, **Buffer GraphQL API** ou **Metricool API**, porque essas APIs baixam o vídeo a partir de uma URL HTTPS temporária com expiração hospedada pelo Storia Studio (`/api/publisher/media-stage/:token.mp4`, com suporte completo a `HEAD` e HTTP `Range 206`).
:::

---

## 4. Pipelines de exportação automática e modelos reutilizáveis

Cada plataforma social pode usar um **Modelo de Exportação** dedicado armazenado no SQLite (`export_templates`), para que você nunca precise reconfigurar o FFmpeg duas vezes.

### Especificações integradas para vídeo vertical e horizontal

| Proporção | Resoluções suportadas | Presets de bitrate | Masterização de áudio |
|---|---|---|---|
| **Vertical `9:16`** *(Shorts, Reels, TikTok, Pinterest)* | `1080×1920` (Full HD), `1440×2560` (2K QHD), `2160×3840` (4K UHD) | **Low** (upload rápido), **Standard** (equilibrado), **High** (máxima nitidez) | 2 passadas `-16 LUFS` EBU R128 |
| **Horizontal `16:9`** *(YouTube, X, LinkedIn)* | `1920×1080`, `2560×1440`, `3840×2160` | **Low**, **Standard**, **High** | 2 passadas `-16 LUFS` EBU R128 |
| **Quadrado `1:1` / Retrato `4:5`** *(Instagram, LinkedIn)* | `1080×1080`, `1080×1350` | **Low**, **Standard**, **High** | 2 passadas `-16 LUFS` EBU R128 |

### Criando modelos de exportação personalizados
1. Abra **Publicador** e role até **Modelos de Exportação** (*Export Templates*).
2. Escolha a plataforma de destino, resolução, FPS (`24`, `30`, `60`), preset de bitrate, alvo de loudness (`-16 LUFS` recomendado) e se deseja gravar as legendas no vídeo.
3. Marque **Definir como padrão** para aquela plataforma para aplicá-lo automaticamente sempre que publicar ou executar uma campanha.

---

## 5. Gerador de metadados com IA

Em vez de colar o mesmo texto em todas as redes sociais, o Storia Studio gera **variações específicas para cada plataforma** a partir do título do projeto, descrição, roteiro e legendas.

### Exemplo de saída — Projeto: *"A Queda de Roma"*

| Plataforma | Estilo gerado |
|---|---|
| **YouTube Shorts** | **Título:** *"O Colapso de Roma Explicado em 60 Segundos"* · Descrição otimizada para SEO + `#Shorts #Historia #RomaAntiga` |
| **TikTok** | **Legenda:** *"Roma não caiu pelo motivo que você imagina — espere pela virada final..."* + hashtags em alta + CTA de retenção |
| **Instagram Reels** | **Legenda:** *"O império que mudou a história para sempre. Salve este reel para rever os 3 pontos de virada..."* + CTA de salvar/compartilhar |

### Tons e idiomas suportados

- **5 Tons:** `Educational` *(Educativo)*, `Viral`, `Professional` *(Profissional)*, `Storytelling` *(Narrativo)*, `News` *(Notícias)*
- **6 Idiomas:** `English (en)`, `Spanish (es)`, `Portuguese (pt)`, `Japanese (ja)`, `French (fr)`, `German (de)`
- **Modelos de Metadados Reutilizáveis:** salve hashtags de assinatura do canal, avisos legais, links de patrocinadores ou CTAs padrão e aplique-os em um clique.

---

## 6. Calendário de Conteúdo e AI Smart Scheduler

![Calendário de Conteúdo e Smart Scheduler IA](../assets/screenshots/publisher-calendar.png)
*Visão mensal do **Calendário** com posts agendados, bandeja *drag-and-drop* inferior e horários sugeridos pelo **Smart Scheduler IA**.*

Abra **Calendário** na barra lateral esquerda para planejar semanas ou meses de conteúdo visualmente.

### Visualizações e ações
- **Visões Diária / Semanal / Mensal:** alterne a granularidade a qualquer momento com filtragem instantânea por status.
- **Emblemas de status:**
  - **Agendado (`scheduled` / `pending`)** — na fila para publicação futura.
  - **Publicado (`published`)** — já no ar na plataforma de destino (clique para abrir a URL externa da publicação).
  - **Falhou (`failed` / `retrying`)** — mostra o log exato do erro e um botão **Tentar novamente** em 1 clique.
  - **Rascunho (`draft`)** — salvo com metadados e preset de exportação, ainda fora da fila.
- **Reagendamento por arrastar e soltar:** arraste qualquer cartão agendado para outro dia ou horário; o Storia Studio atualiza o agendamento no SQLite imediatamente.
- **Reagendamento em massa:** desloque um lote inteiro de postagens futuras para frente ou para trás em horas/dias sem perder as regras de espaçamento.
- **Lotes de conteúdo e prioridade na fila:** atribua prioridade mais alta a lançamentos oportunos para que publiquem antes dos itens perenes da fila.

### Como o AI Smart Scheduler escolhe os horários de pico
Quando você clica em **Smart Schedule** (ou omite um horário explícito em `schedule_video`), o Storia Studio analisa:
1. **Suas métricas históricas** (visualizações, retenção e taxa de engajamento por hora e dia da semana nas suas contas conectadas).
2. **Referências iniciais por plataforma (*cold-start*)** (por exemplo, janelas de pico do YouTube Shorts `12:00 / 15:00 / 18:00 / 20:00`; TikTok `11:00 / 14:00 / 19:00 / 21:00`; LinkedIn nas manhãs úteis `08:00–12:00`).
3. **Seu espaçamento atual da fila e limites diários**, garantindo que dois vídeos nunca colidam na mesma conta.

---

## 7. Campanhas automatizadas de vários dias

Tem um acervo de vídeos curtos finalizados (por exemplo, **20 vídeos concluídos** para publicar de forma constante ao longo de **30 dias**)? Use **Campanhas** para transformá-los em um cronograma de publicação automático.

### Presets de campanha integrados

| Preset | Cadência | Duração padrão | Ideal para |
|---|---|---:|---|
| **Crescimento Diário** (`daily_growth`) | `1–2 posts/dia` | `30 dias` | Crescimento constante diário de audiência em Shorts/Reels/TikTok |
| **Crescimento Agressivo** (`aggressive_growth`) | `3 posts/dia` | `14–30 dias` | Testes rápidos multiplataforma e tração viral |
| **Canal Educativo** (`educational_channel`) | `1 post/dia` | `30 dias` | Séries explicativas, história, ciência e tutoriais |
| **Canal de Histórias** (`story_channel`) | `1–2 posts/dia` | `30 dias` | Narrativas animadas episódicas e ganchos em sequência |
| **Promoção de Marca** (`brand_promotion`) | `1 post/dia` | `14 dias` | Lançamentos de produtos, anúncios e publicação cruzada |

### Regras de segurança integradas
- **Sem spam duplicado:** aplica uma janela de intervalo (*cooldown*) por projeto em cada plataforma e deduplica agendamentos idênticos de `(projeto, conta)`.
- **Intervalo mínimo entre postagens:** espaça automaticamente as publicações em horas para que os algoritmos avaliem cada vídeo de forma independente.
- **Pausar / Retomar / Cancelar a qualquer momento:** pausar uma campanha interrompe horários pendentes futuros sem afetar vídeos já publicados.

---

## 8. Fila de publicação e estados dos jobs

Cada publicação é rastreada na **Fila de Publicação** persistente em SQLite (`queue_jobs` + `scheduled_posts`), que sobrevive a reinicializações do aplicativo sem perda de dados.

| Estado | Significado |
|---|---|
| `pending` | Criado e aguardando o loop de worker ou o pipeline de exportação iniciar. |
| `scheduled` | Aguardando até chegar o timestamp exato de `scheduledAt`. |
| `publishing` | Exportando no momento (se necessário) e fazendo upload para a API social ou ponte. |
| `published` | Publicado com sucesso; ID externo e URL do post registrados. |
| `retrying` | Erro temporário (timeout de rede / limite HTTP `429`); agendado para nova tentativa automática com *exponential backoff*. |
| `failed` | Esgotou o máximo de tentativas ou atingiu um erro permanente (ex.: token expirado ou túnel ausente); inspecione o log de erro e clique em **Tentar novamente** após corrigir. |
| `canceled` | Cancelado manualmente pelo usuário ou por um agente de IA antes de ir ao ar. |

---

## 9. Painel de Analytics e exportação de relatórios

![Painel de Analytics multiplataforma](../assets/screenshots/publisher-analytics.png)
*KPIs gerais, gráfico de tendência diária, comparação entre plataformas, ranking de vídeos e exportação **CSV** / **JSON** *(dados sandbox de demonstração)*.*

Abra **Análises** para acompanhar o desempenho real pós-publicação em todas as contas conectadas:

- **Cartões de KPI resumidos:** Total de Visualizações, Tempo de Exibição, Taxa Média de Retenção, Taxa de Cliques (**CTR**), Taxa de Engajamento, Curtidas, Comentários, Compartilhamentos e Seguidores Conquistados.
- **Gráficos de tendência de crescimento:** evolução diária de desempenho em períodos de `7`, `30`, `90` ou `365` dias.
- **Tabela comparativa de plataformas:** compare visualizações médias, retenção e engajamento lado a lado entre YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn e Pinterest.
- **Vídeos com melhor desempenho:** ranking com link direto de volta ao projeto original no Storia Studio para você replicar formatos vencedores.
- **Exportar relatórios:** baixe relatórios limpos em **CSV** ou **JSON** com um clique para planilhas, clientes ou patrocinadores.

::: tip Observação sobre contas via ponte (Bridge) e Analytics
Postagens publicadas por **OAuth 2.0 Nativo** atualizam automaticamente estatísticas ao vivo diretamente da API de métricas de cada plataforma (como YouTube Analytics e Instagram Insights). Postagens enviadas por pontes de terceiros (**Publer**, **Buffer**, **Metricool**) ficam registradas no seu histórico de publicações e podem ser analisadas em detalhe completo dentro do painel de métricas do provedor da ponte.
:::

---

## 10. Automatizando publicações com agentes de IA (9 ferramentas MCP)

![Central IA e MCP com 9 ferramentas de Auto Publisher](../assets/screenshots/ai-mcp-workspace.png)
*Central **IA e MCP** com gerador de configuração pronto para copiar e as 9 ferramentas MCP do **Auto Publisher**.*

Todos os recursos do Auto Publisher estão expostos no servidor **Model Context Protocol (MCP)** do Storia Studio (`stdio` e Streamable HTTP `/mcp`), permitindo que Claude Code, ChatGPT, Gemini, Codex, OpenCode ou Google Antigravity planejem, gerem metadados, agendem e revisem toda a sua distribuição social!

| Ferramenta MCP | O que ela faz |
|---|---|
| `publish_video` | Publica um projeto concluído imediatamente (ou coloca na fila) em uma ou mais contas conectadas, gerando automaticamente exportações otimizadas e metadados IA se omitidos. |
| `schedule_video` | Agenda um projeto no Calendário de Conteúdo em um timestamp ISO-8601 específico ou automaticamente no melhor horário de engajamento do AI Smart Scheduler. |
| `cancel_publication` | Cancela um job ou espaço do calendário em estado `pending`, `scheduled` ou `retrying` antes de ir ao ar. |
| `connect_platform` | Inicia um fluxo seguro de conexão OAuth 2.0 (a aprovação sempre acontece com segurança no navegador local do desktop sob regras Zero-Trust). |
| `disconnect_platform` | Desconecta uma conta social vinculada e exclui suas credenciais criptografadas *(apenas no host desktop local)*. |
| `generate_metadata` | Gera títulos, legendas, descrições, hashtags, palavras-chave e CTAs específicos por plataforma em 5 tons e 6 idiomas. |
| `get_analytics` | Recupera KPIs pós-publicação (visualizações, tempo de exibição, retenção, CTR, engajamento, seguidores, comparações entre plataformas e melhores vídeos). |
| `get_queue` | Inspeciona todos os jobs da fila de publicação filtrados por estado (`pending`, `scheduled`, `publishing`, `published`, `failed`, `retrying`, `canceled`) junto com as contas conectadas. |
| `create_campaign` | Lança uma campanha automatizada de vários dias (ex.: 20 vídeos em 30 dias, 2 posts/dia) usando qualquer preset (`daily_growth`, `aggressive_growth`, `educational_channel`, `story_channel`, `brand_promotion`). |

### Prompts prontos para IA no Auto Publisher

::: details Exemplo 1 — Gerar metadados e agendar um vídeo com Smart Scheduler
> *"Use `generate_metadata` para o projeto `proj_fall_of_rome` em português com tom `storytelling` para YouTube Shorts, TikTok e Instagram Reels. Mostre os títulos e legendas gerados e, em seguida, chame `schedule_video` usando o Smart Scheduler para que cada plataforma publique no seu melhor horário de engajamento."*
:::

::: details Exemplo 2 — Lançar uma campanha automatizada de 30 dias
> *"Verifique minhas contas conectadas com `get_queue` e depois use `create_campaign` para montar uma campanha `educational_channel` de 30 dias chamada 'Mês da História Antiga', publicando 2 posts por dia nas minhas contas do YouTube Shorts e TikTok sem duplicar projetos."*
:::

::: details Exemplo 3 — Auditoria semanal de Analytics
> *"Chame `get_analytics` para os últimos 30 dias. Me diga qual plataforma tem a maior taxa de retenção e de engajamento, liste meus 3 vídeos com melhor desempenho e sugira 3 novos temas de continuação com base no que performou melhor."*
:::

---

[← Guia rápido do editor](./editor-guide.md) · [Próximo: Guia de conexão de contas sociais →](./social-accounts-guide.md)
