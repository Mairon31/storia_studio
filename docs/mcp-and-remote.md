# Referencia técnica: MCP para IAs y acceso remoto

Storia Studio implementa el estándar **Model Context Protocol (MCP `2025-11-25`)** sobre `stdio` y **Streamable HTTP (`/mcp`)** con autenticación **OAuth 2.1 + PKCE (`S256`)**, **Dynamic Client Registration (RFC 7591)** y **Client ID Metadata Documents (CIMD)** para compatibilidad completa con:

- **Claude Code CLI** y **Claude (Web / Desktop)**
- **ChatGPT Web** (*Apps & Connectors*) y **OpenAI Codex CLI**
- **Gemini Web** y **Google Antigravity**
- **OpenCode**, **Cursor**, **Windsurf** y **VS Code**

> ¿Buscas una guía práctica para montar tu primer video con una IA? Ve directo al **[Tutorial paso a paso de MCP](./mcp-tutorial.md)**.

---

## 1. Endpoints de descubrimiento y autorización

El servidor local expone todos los endpoints estándar requeridos por clientes web y CLI:

| Endpoint | Estándar / Uso |
|---|---|
| `GET /.well-known/oauth-protected-resource` y `/mcp` | RFC 9728 — Metadatos del recurso protegido (`/mcp`). |
| `GET /.well-known/oauth-authorization-server` (+ alias `/mcp` y `openid-configuration`) | RFC 8414 — Metadatos del servidor OAuth 2.1 (`S256`, `client_id_metadata_document_supported: true`). |
| `POST /oauth/register` | RFC 7591 — Registro dinámico de clientes (DCR). |
| `GET` / `POST /oauth/authorize` | Pantalla local de consentimiento con CSRF y verificación de Token MCP. |
| `POST /oauth/token` | Intercambio `authorization_code` + PKCE `S256` y rotación de `refresh_token`. |
| `POST /oauth/revoke` | RFC 7009 — Revocación de tokens. |
| `GET` / `POST` / `DELETE /mcp` (y `/mcp/`) | Transporte Streamable HTTP sin estado (JSON-RPC) + `401 WWW-Authenticate` con `resource_metadata`. |

### Compatibilidad avanzada incluida
- **Puertos loopback efímeros (RFC 8252 §7.3):** permite puertos dinámicos en `localhost`, `127.0.0.1` y `[::1]` usados por **Claude Code**, **Codex CLI** y **OpenCode**.
- **CIMD (Client ID Metadata Documents):** permite que clientes como **Google Antigravity** se autentiquen pasando su URL HTTPS como `client_id` sin registro previo, validado contra SSRF mediante `safeFetchPublicUrl`.
- **Normalización de cabeceras HTTP:** normaliza `Accept` y `Content-Type` en `req.headers` y `req.rawHeaders` para evitar respuestas `406 Not Acceptable` en proxies o clientes estrictos.

---

## 2. Túneles HTTPS recomendados

Desde **Ajustes › Remoto (Túnel)**:

| Proveedor | Recomendado para | Nota importante |
|---|---|---|
| **Cloudflare Tunnel (`cloudflared`)** | **Todos los clientes (Recomendado)** | Sirve HTTPS limpio sin pantallas intersticiales; funciona con OAuth 2.1 en ChatGPT Web, Claude Web, Gemini Web y CLI. Soporta modo *Quick* gratis o *Zero Trust Named Tunnel* con dominio fijo. |
| **ngrok** | Clientes CLI o dominios pagos sin pantalla intersticial | En cuentas gratuitas `*.ngrok-free.*`, ngrok inyecta HTML de advertencia que bloquea OAuth en navegadores/conectores web. Para CLI, Storia incluye automáticamente `ngrok-skip-browser-warning: true` en los snippets. |

### Acceso remoto desde móvil o tablet (1 clic)
Al activar cualquier túnel, **Ajustes › Remoto (Túnel)** muestra una **URL segura para móvil** (`/auth/remote?code=...`) que guarda una cookie firmada `HttpOnly; SameSite=Lax; Secure` (7 días) y limpia el código de la URL. Pulsar **Revocar** cierra al instante todas las sesiones móviles activas.

---

## 3. Protecciones de seguridad Zero-Trust

- **Bóveda cifrada (`AES-256-GCM`):** las claves de API (TTS) y tokens de túnel se cifran en disco con una clave maestra local fuera del proyecto (`~/.storia-studio/.vault.key`).
- **Aislamiento de administración local:** credenciales, túneles, OAuth, librerías, onboarding y actualizaciones solo aceptan peticiones directas desde el equipo local (`localhost` / `127.0.0.1`) sin cabeceras de proxy ni de cliente MCP (`403 Forbidden`).
- **Restricción de disco en MCP HTTP:** sobre `/mcp` remoto se deshabilitan las herramientas de lectura/escritura arbitraria del disco local (`import_local_asset`, `replace_project_asset(local_file)`, `capture_frame(saveToPath)`).
- **Anti-SSRF y Anti-XSS:** validación DNS/HTTPS en cada redirección y sanitización + CSP sandbox en SVGs.

Consulta todos los detalles en la **[Política de seguridad](./security.md)**.

---

[← Tutorial paso a paso MCP](./mcp-tutorial.md) · [Siguiente: Releases y actualizaciones →](./releases-and-updates.md)
