# Guia rápido do editor e fluxos de trabalho

Este guia aborda o espaço de trabalho unificado, as capas de projeto e as ferramentas essenciais de edição do **Storia Studio** — seja criando manualmente ou refinando vídeos montados ao vivo pelo seu assistente de IA via MCP.

---

## 1. Espaço de trabalho unificado e Editor sem distrações

![Painel unificado de projetos](../assets/screenshots/home-dashboard.png)
*Barra lateral unificada com acesso rápido a **Projetos**, **Assets**, **IA e MCP**, **Publisher**, **Calendário**, **Analytics** e **Contas**.*

![Editor WebGL2 em tela cheia sem distrações](../assets/screenshots/editor-workspace.png)
*Editor em tela cheia: painéis à esquerda, viewport WebGL2 a 60 FPS, **Inspetor** à direita e linha do tempo multipista com formas de onda.*

O Storia Studio separa o gerenciamento do espaço de trabalho da edição de vídeo em tela cheia:

- **Barra lateral do Workspace Shell** — barra minimalista limpa que dá acesso instantâneo em 1 clique a **Projetos**, **Estilos**, **Editor**, **Assets**, **IA e MCP**, **Publicador**, **Calendário**, **Análises** e **Contas**.
- **Visão dedicada de Estilos (*Overview*)** — explore os **107 estilos de arte visual e direção IA** direto da tela inicial (**Principais Storia (9)** com capas SVG `1280×720` e **Opuscar Film Library (98)** com busca e filtro de 15 categorias) sem poluir a barra do Editor.
- **Editor em tela cheia sem distrações** — sempre que você abre um projeto no **Editor**, a barra lateral do Workspace **se oculta automaticamente**, dedicando 100% da tela ao viewport WebGL2 a 60 FPS, ao inspetor e à linha do tempo multipista (clique em **Projetos** na barra superior a qualquer momento para voltar).
- **Pré-visualizações automáticas de capa do projeto** — cada cartão de projeto exibe uma pré-visualização visual real capturada automaticamente do viewport WebGL2 enquanto você trabalha no Editor (ou renderizada sob demanda em **Miniatura / Capa**).
- **Interface 100% multilíngue** — alterne instantaneamente entre **English**, **Español**, **Português** e **Français** pela barra superior sem perder trabalho não salvo.

---

## 2. Painéis laterais esquerdos do Editor

![Galeria dedicada de Estilos com Storia Principais e Lemo-Opuscar](../assets/screenshots/styles-customization.png)
*Explore os **9 estilos Principais Storia** e **98 estilos de cinema Lemo-Opuscar** na seção dedicada **Estilos** da tela inicial.*

![Painel Cast e Inspetor de rigs 2D](../assets/screenshots/editor-inspector-cast.png)
*Painel **Cast** com o **Inspetor** direito para configurar poses, expressões, roupas, transformação (`X`/`Y`/`Escala`/`Rotação`), paralaxe e keyframes.*

![Painel de legendas e 39 presets karaokê](../assets/screenshots/editor-subtitles.png)
*O painel **Subs** reúne 39 presets CapCut/Reels, importação `.srt`/`.vtt`, ritmo TikTok e síntese de voz TTS a partir das legendas.*

| Aba lateral | O que você pode fazer |
|---|---|
| **Cenas** | Criar, reordenar, duplicar e ajustar duração, atmosfera, transições e enquadramento de câmera por cena. |
| **Assets** | Importar seus próprios arquivos do projeto (`SVG`, `PNG`, `JPG`, `WebP`, `GIF`, vídeo B-roll `MP4`/`WebM`, áudio e fontes `.ttf`/`.otf`/`.woff`/`.woff2`), ativar escala Pixel-Art (`nearest`) e abrir o **Editor de Código SVG ao vivo**. Para fontes globais reutilizáveis entre projetos, use **Configurações › Fontes**. |
| **Stock & Wiki** | Buscar e inserir **fotos reais, vídeos stock B-roll HD MP4, retratos de figuras históricas/públicas reais, personagens de wikis do Fandom e image boards SFW**: **Pexels** (API key gratuita), **Pixabay** (API key gratuita), **Wikipédia** (`ES`/`EN`/`PT`/`FR`), **Wikimedia Commons Fotos**, **Fandom Wikis** (`*.fandom.com`), **Safebooru (SFW)** e **Wallhaven (SFW)** — insira como **cartão Polaroid/PiP**, **Sprite**, **Fundo** ou **Vídeo B-roll** com atribuição automática em `credits.txt`. |
| **Vetores** | Buscar e importar milhões de recursos gratuitos (`Openverse`, `Iconify`, `Game & Pixel Art Sprites`, `OpenMoji`, `Wikimedia Commons` e fundos SVG incluídos). |
| **Áudio** | Importar seus próprios **Áudios, SFX e Músicas** (via seletor nativo ou arrastar e soltar) e explorar bibliotecas gratuitas ou **Meus Áudios / Local**. |
| **Voz TTS** | Sintetizar narração a partir de texto ou diretamente das legendas (agrupado ou sincronizado por bloco) usando **12 provedores TTS** (**Windows SAPI**, **macOS Say**, **Edge-TTS Neural $0**, **Hugging Face TTS Hub `BETA`** — filtrado aos modelos instalados, **Google Gemini TTS** com direção de estilo, **Google Cloud Chirp 3 HD**, **Piper ONNX**, **Kokoro-82M**, **ElevenLabs**, **VoiceStudio**, **OpenAI**, **API HTTP personalizada**). Veja **[Suíte TTS e Hub de Modelos](./tts-and-model-hub.md)**. |
| **Transiç.** | Aplicar **48** transições estilo CapCut e 3D (`depth_zoom_3d`, `card_flip_3d`, `cube_rotate_3d`, `dof_blur_cross`, `anamorphic_flare_wipe`, `parallax_wipe_25d`, `ink_brush_wipe`, `portal_vortex`) com efeitos sonoros procedurais sincronizados. |
| **Efeitos** | Adicionar **66** efeitos temporais incluindo câmera 3D real (`camera_orbit_3d`, `crane_reveal`, `dolly_push_3d`, `rack_focus_dof`, `parallax_sway_25d`, `cinematic_tracking`), shaders GPU (`tilt_shift_dof`, `anamorphic_bloom`, `spiderverse_halftone`, `filmic_teal_orange`) e atmosferas 3D (`volumetric_fog`, `floating_embers_3d`). |
| **Elenco** | Montar personagens 2D articulados com figurinos por papel, penteados, chapéus, óculos, poses, piscar/respiração orgânicos, IK, sombras projetadas em perspectiva 3D e rim-light GPU. |
| **Legendas** | Editar legendas, importar `.srt`/`.vtt`, transcrever offline com **Whisper** e escolher entre 39 presets CapCut/Reels e Explicativos (incluindo **Kurzgesagt Explicativo**, **Editorial Selection Box** e **Sci-Tech Acid Lime**). |
| **Look** | Ativar shaders GPU WebGL2 (`PSX 1998`, `Pixel Art`, `Cinematic`, `Noir`, Tilt-Shift DoF, ACES Filmic, bloom anamórfico, halation, grão, vinheta) e restaurar snapshots pelos recibos de edição. |

> **Para onde foi Estilos?** A galeria **Estilos** saiu da barra lateral do Editor e ganhou sua própria seção **Estilos** na página principal (`StylesOverviewView`), com **9 estilos Principais Storia** e **98 estilos de cinema Lemo-Opuscar** em 15 categorias.

---

## 3. Gerenciador global de fontes offline (**Configurações › Fontes**)

Abra **Configurações › Fontes** (ou clique em **`+ Fontes`** no seletor tipográfico do **Inspetor** ou de **Legendas**, ou pela Paleta de Comandos `Ctrl + K`):

- **Minhas fontes (importação local):** arraste e solte ou selecione um ou mais arquivos multipeso (`.ttf`, `.otf`, `.woff2`, `.woff`, máx. `15 MB` cada; Web e Tauri Desktop). Família, peso (`100`–`900`) e itálico são detectados automaticamente, com renomeação, edição de categoria e exclusão por peso ou família inteira.
- **Explorar bibliotecas grátis (sem API key):** busque e pré-visualize ao vivo **2.290+ fontes gratuitas** com texto de teste e controle de tamanho no **Google Fonts** (~1.995, fallback CSS2), **Fontshare** (100 fontes ITF gratuitas: *Satoshi*, *Clash Display*, *Cabinet Grotesk*, *General Sans*, *Switzer*) e **Fontsource Open Source** (~198 fontes OFL/MIT: *0xProto*, *Cascadia Code*, *Monaspace Neon*, etc.).
- **Paridade 100% offline:** os pesos escolhidos (Regular + Bold por padrão, até 6) são salvos localmente em `<modelsDir>/fonts/` (`manifest.json`, cache 12 h + fallback offline curado), aparecem imediatamente no `VisualFontPicker` (aba **Instaladas**, selos `LOCAL` / `OFFLINE`) e em **Brand Kits**, e carregam igualmente no viewport WebGL2 e na exportação FFmpeg.

---

## 4. Importando seus próprios Áudios, SFX e Músicas

![Biblioteca de áudio, SFX e importação local](../assets/screenshots/editor-audio-library.png)
*Importe áudios locais (`SFX`, `Música`, `Voz`, `Ambiente`) com **Salvar em Meus Áudios** ou busque sons CC0/CC-BY no **Openverse** e **Wikimedia Commons**.*

![Ajustes — Bibliotecas gratuitas](../assets/screenshots/settings-libraries.png)
*Ative/desative bibliotecas sem API key (**Openverse**, **Iconify Vector Hub**, **Wallhaven**, **Safebooru**, **Wikimedia**) em **Ajustes › Bibliotecas**.*

Abra a aba **Áudio** na barra lateral esquerda:

1. Selecione a pista de destino: **SFX**, **Música**, **Voz** ou **Ambiente**.
2. Clique em **Escolher arquivos ou arrastar aqui** ou solte um ou mais arquivos de áudio diretamente no cartão.
3. Formatos suportados: `MP3`, `WAV`, `M4A`, `AAC`, `AIFF`, `CAF`, `OGG`, `OPUS`, `FLAC` e `WebM`.
4. O Storia Studio detecta a **duração exata**, cria automaticamente a pista correspondente se necessário e insere os clipes na posição do cursor.
5. Mantenha **Salvar em Meus Áudios** marcado para guardar uma cópia reutilizável em `<modelsDir>/user-audio/` acessível em todos os projetos.

> **Compatibilidade no macOS:** formatos que o WebKit/Safari não decodifica nativamente (`.ogg`, `.opus`, `.aiff`, `.caf`) são transcodificados automaticamente para `WAV 48 kHz estéreo` na importação.

---

## 5. Linha do tempo, Vídeo B-Roll e Mixagem de áudio

![Modal de Brand Kits reutilizáveis](../assets/screenshots/brand-kits-modal.png)
*Salve e aplique identidades visuais de canal (paleta, fontes, estilo, legendas, formato e marca d'água) em **Brand Kits**.*

![Ajustes — Motor WebGL2 e PixiJS](../assets/screenshots/settings-render.png)
*Ajuste qualidade de preview, amostras de *Motion Blur*, ângulo de obturação (`180°`), cache de GPU, antialiasing e *Pixel Snap* em **Ajustes › Renderização**.*

![Ajustes — Interface e idioma](../assets/screenshots/settings-interface.png)
*Personalize idioma, tema, densidade, atalhos, formas de onda e zonas seguras em **Ajustes › Interface e idioma**.*

- **Títulos centralizados em espaço de tela e fixação HUD:** camadas de texto usam `parallaxDepth = 0` por padrão para que títulos centralizados não se desloquem nem sejam cortados ao mover a câmera (arraste/alinhamento em espaço de tela + correção HUD em 1 clique no **Inspetor**).
- **Ímã (Snap):** alinha clipes, cenas, camadas, marcadores e legendas ao quadro exato.
- **Vídeo B-Roll MP4 / WebM e Chroma Key:** adicione camadas de vídeo com remoção de fundo verde/azul em tempo real via WebGL2.
- **Auto Jump-Cut e Beat Grid:** remova silêncios mortos automaticamente com FFmpeg `silencedetect` e detecte marcações de BPM para cortes rítmicos.
- **Editor de Curvas (Graph Editor):** ajuste curvas de velocidade e molas diretamente na linha do tempo.
- **Auto-Ducking e DSP em 1 clique:** reduz automaticamente o volume da música sob a voz e executa remoção de ruído, realce vocal ou normalização `-16 LUFS`.
- **Brand Kits e Pacotes Portáteis `.storia`:** salve identidades de canal (paleta, fontes, estilo, preset de legendas) e exporte/importe arquivos `.storia` autocontidos.

---

## 6. Atalhos de teclado essenciais

| Atalho | Ação |
|---|---|
| `Espaço` | Reproduzir / Pausar pré-visualização a 60 FPS |
| `Ctrl + K` / `Cmd + K` | Abrir Paleta de Comandos |
| `←` / `→` | Avançar ou retroceder 1 quadro exato |
| `Shift + ←` / `→` | Saltar 5 quadros |
| `Ctrl + Z` / `Ctrl + Shift + Z` | Desfazer / Refazer atômico |
| `Ctrl + S` | Salvar projeto imediatamente no disco |
| `Ctrl + E` | Abrir janela de Exportação MP4 |
| `Ctrl + Roda` | Aumentar / diminuir zoom da pré-visualização |

---

## 7. Exportação MP4 1:1, Capas e Auto Publisher

![Modal de exportação FFmpeg 1:1 com NVENC](../assets/screenshots/export-modal.png)
*Janela **Exportar vídeo (`FFmpeg 1:1`)**: proporção, resolução, FPS, perfil CRF, codificador GPU (`h264_nvenc`), *workers* paralelos, *Motion Blur*, `.srt` e masterização `-16 LUFS`.*

1. Pressione `Ctrl + E` ou clique em **Exportar MP4** na barra superior.
2. Escolha a resolução (`720p`, `1080p`, `2K` ou `4K`), FPS (`24`, `30`, `60`) e qualidade.
3. Deixe o Codificador em **Auto** para usar automaticamente **NVIDIA NVENC**, **macOS VideoToolbox**, **Linux VAAPI/QSV** ou **CPU (`libx264`)**.
4. Opcionalmente ative *Motion Blur* sub-quadro e exportação `.srt`, ou gere capas `16:9` / `9:16` / `1:1` pelo botão **Miniatura / Capa** na barra superior.
5. Os arquivos MP4 finalizados são salvos em `<projectsDir>/<projeto>/exports/` com masterização de áudio em 2 passadas a **`-16 LUFS` (EBU R128)**.
6. Pronto para distribuir? Acesse **Publicador** para gerar automaticamente títulos/legendas/hashtags com IA e publicar diretamente no **YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn e Pinterest** — veja o **[Guia do Auto Publisher](./auto-publisher.md)**.

---

[← Primeiros passos](./getting-started.md) · [Próximo: Suíte TTS e Hub de Modelos →](./tts-and-model-hub.md)
