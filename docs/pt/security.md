# Política de segurança

## Arquitetura e proteções integradas

![Cofre criptografado AES-256-GCM](../assets/screenshots/settings-apis-vault.png)
*Todas as API keys e tokens são criptografados com `AES-256-GCM` e restritos ao acesso loopback local (`127.0.0.1`).*

![Segurança de rede local e token Bearer MCP](../assets/screenshots/settings-network.png)
*Controles local/LAN, OAuth 2.1 + PKCE e rotação de token Bearer em **Ajustes › Rede local (LAN)**.*

O Storia Studio foi projetado como uma aplicação **local-first** com endurecimento **Zero-Trust** para rede local (LAN), túneis remotos (`Cloudflare` / `ngrok`), **contas sociais do Auto Publisher** e integrações com o Model Context Protocol (MCP):

- **Cofre de Segredos Criptografado (`AES-256-GCM`):** chaves de API TTS (**tokens do Hugging Face**, **Google Gemini**, **Google Cloud TTS**, ElevenLabs, OpenAI, VoiceStudio, API HTTP personalizada), **API keys de bibliotecas de mídia (Pexels / Pixabay / Wallhaven)**, tokens de túnel, códigos de acesso remoto, **API keys do Publer / Buffer / Metricool** e **Client Secrets, Access Tokens e Refresh Tokens de OAuth 2.0 social** são criptografados no disco com uma chave mestra local de 256 bits armazenada fora do repositório (`~/.storia-studio/.vault.key`, permissões `0600`). Segredos nunca são salvos em texto plano no `publisher.db` ou em arquivos JSON de configuração, nunca são retornados em texto plano via REST e são removidos automaticamente de mensagens de erro e logs.
- **Isolamento estrito de administração local:** gestão de credenciais, **downloads e verificação de token do Hub Hugging Face (`/api/tts/hf/*`) e gerenciamento de runtimes Python (`/api/tts/runtime/*`)**, **API keys de bibliotecas de mídia (`/api/libraries/credentials`)**, **configuração/sincronização de pontes sociais (`/api/publisher/bridges/*`)**, **mutações de apps/contas OAuth sociais (`/api/publisher/accounts/*`)**, controles de túnel, revogação OAuth, configuração de bibliotecas, onboarding, persistência de idioma e ações do atualizador exigem estritamente uma requisição direta de loopback (`127.0.0.1` / `localhost`) sem cabeçalhos de proxy ou MCP (`401` / `403 Forbidden` caso contrário).
- **Staging efêmero de mídia assinado:** ao publicar por APIs que baixam o vídeo via URL HTTPS (Instagram Reels Nativo, Buffer, Metricool), o Storia Studio gera um token aleatório de uso exclusivo com expiração (`/api/publisher/media-stage/:token.mp4`) restrito somente àquele arquivo exportado específico (`Cache-Control: no-store`, `Accept-Ranges: bytes`). Os tokens expiram automaticamente após a conclusão do upload.
- **Porta Zero-Trust para túneis remotos:** tráfego vindo de túneis públicos ou proxies reversos precisa apresentar um token **OAuth 2.1 + PKCE (`S256`)** válido, um Bearer Token MCP ou um cookie de sessão móvel assinado **`HttpOnly; SameSite=Lax; Secure`** emitido via `/auth/remote?code=...`. Rotacionar o link móvel revoga imediatamente todas as sessões móveis ativas.
- **Restrição de disco no MCP remoto:** via Streamable HTTP (`/mcp`), ferramentas de leitura/escrita arbitrária do sistema de arquivos do host (`import_local_asset`, `replace_project_asset(local_file)`, `capture_frame(saveToPath)`) são desativadas. Mesmo no modo `stdio` local, caminhos sensíveis de credenciais (`.vault.key`, `.ssh`, `.aws`, `.gnupg`, `.env`, etc.) são bloqueados.
- **Proteção Anti-SSRF:** pré-visualizações de bibliotecas remotas, importações e consultas CIMD exigem URLs exclusivamente HTTPS, bloqueiam alvos DNS loopback/RFC1918/link-local/metadados cloud e revalidam cada redirecionamento. Downloads de bibliotecas de fontes gratuitas (`/api/fonts/library/*`) restringem o tráfego a uma allowlist explícita de hosts HTTPS confiáveis (`api.fontsource.org`, `cdn.jsdelivr.net`, `fonts.googleapis.com`, `fonts.gstatic.com`, `api.fontshare.com`, `cdn.fontshare.com`) com validação manual por redirecionamento.
- **Proteção Anti-XSS e uploads seguros:** SVGs enviados são sanitizados (`<script>`, `<foreignObject>`, `on*`, `javascript:`), servidos com `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox`; arquivos de fonte enviados e baixados (`.ttf`, `.otf`, `.woff2`, `.woff`, máx. `15 MB`) passam por validação estrita de **magic bytes**, sanitização de nomes (sem *path traversal*) e `X-Content-Type-Options: nosniff`; uploads executáveis/HTML são rejeitados.
- **Integridade das atualizações (SHA-256):** todo pacote de runtime ou instalador baixado é verificado criptograficamente contra seu checksum **SHA-256** publicado antes de ser extraído ou executado.

## Reportar uma vulnerabilidade

Se você encontrar uma vulnerabilidade de segurança, **não** abra uma issue pública no GitHub com detalhes de exploração. Entre em contato em privado com o mantenedor do repositório via GitHub Security Advisories informando:

1. Endpoint, ferramenta MCP ou caminho de arquivo afetado.
2. Passos mínimos de reprodução ou prova de conceito.
3. Impacto estimado e mitigação sugerida (se conhecida).
