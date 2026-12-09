# Referencia técnica MCP y acceso remoto

Storia Studio implementa de forma nativa el estándar **Model Context Protocol (MCP)** (`2025-11-25`) para que los clientes de IA (**Claude Code**, **Claude Web/Desktop**, **ChatGPT**, **Codex CLI**, **OpenCode**, **Google Antigravity**, **Gemini**, **Cursor**) puedan inspeccionar fotogramas renderizados, editar escenas, administrar Brand Kits, sincronizar subtítulos, importar assets, lanzar exportaciones MP4 y automatizar en vivo la **publicación y programación en redes sociales**.

---

## 1. Modo local (`stdio`)

1. Compila el espacio de trabajo (`pnpm build`).
2. Usa `scripts/mcp-config.example.json` apuntando a `apps/mcp/dist/index.js`:

```json
{
  "mcpServers": {
    "storia-studio": {
      "command": "node",
      "args": ["/path/to/storia_studio/apps/mcp/dist/index.js"],
      "env": {
        "STORIA_SERVER_HOST": "127.0.0.1",
        "STORIA_SERVER_PORT": "4310"
      }
    }
  }
}
```

---

## 2. Modo remoto (`Streamable HTTP` en `/mcp`, OAuth 2.1 y CIMD)

![Ajustes — Red local y endpoint Streamable HTTP /mcp](../assets/screenshots/settings-network.png)
*Modo local vs. LAN, puerto del servidor, `/mcp` Streamable HTTP, estado OAuth 2.1 + PKCE y token Bearer en **Ajustes › Red local (LAN)**.*

Abre **Ajustes › Remoto (Túnel)** o **Ajustes › MCP para IAs**:

- **Túneles HTTPS integrados:** compatible con **Cloudflare Tunnel** (recomendado para conectores web de IA y alojamiento temporal de video social) y **ngrok**, con instalación de binarios en 1 clic.
- **Cumplimiento de estándares:**
  - **RFC 9728** Protected Resource Metadata (`/.well-known/oauth-protected-resource` y `/.well-known/oauth-protected-resource/mcp`).
  - **RFC 8414 y OIDC** Authorization Server Metadata con `client_id_metadata_document_supported: true`.
  - **OAuth 2.1 + PKCE (`S256`)** con Dynamic Client Registration (RFC 7591), coincidencia de puertos loopback efímeros RFC 8252 §7.3 (Claude Code, Codex, OpenCode) y **CIMD** (Google Antigravity).
  - **Enlace móvil en 1 clic:** emite una cookie firmada `HttpOnly; SameSite=Lax; Secure` para editar desde celular o tablet; rotar el enlace revoca de inmediato todas las sesiones móviles activas.

---

## 3. Cloudflare Tunnel persistente (Named Token) y prevención de `502`

![Ajustes — Cloudflare Persistent Tunnel y Service URL HTTP](../assets/screenshots/settings-remote-tunnel.png)
*El panel **Conexión remota** muestra `cloudflared`, modo Named Token, puente IPv6 `[::1]` activo y la **Service URL** HTTP copiable para evitar errores `502` (puerto por defecto `4310`).*

Si deseas un dominio personalizado permanente (por ejemplo, `https://studio.yourdomain.com`) para **MCP**, **acceso móvil**, **Redirect URIs de OAuth 2.0** y **alojamiento temporal de video para Instagram / Buffer / Metricool**:

1. Abre [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/) → **Networks → Tunnels → Create a tunnel → Cloudflared**.
2. Copia el **Tunnel Token** (`eyJhIjoi...`).
3. En **Public Hostname**, configura la ruta de tu dominio con la **Service URL exacta que muestra Storia Studio**:
   - **Service Type:** `HTTP` *(nunca `HTTPS` — Cloudflare termina TLS automáticamente)*
   - **URL:** `127.0.0.1:4310` *(el servidor local de Storia Studio, NO `localhost:5173` de Vite)*
4. En Storia Studio → **Ajustes → Remoto (Túnel) → Cloudflare Tunnel**:
   - Selecciona **URL persistente (Zero Trust Named Tunnel Token)**.
   - Pega tu **Tunnel Token** y tu **Dominio persistente** (p. ej., `studio.yourdomain.com`).
   - Haz clic en **Activar túnel ahora**.

::: warning Cómo evitar errores `502 Bad Gateway`
Apuntar la ruta de Public Hostname en Cloudflare a `https://localhost:5173` o `https://127.0.0.1:4310` provoca **HTTP 502 Bad Gateway**, porque Storia Studio sirve HTTP local sin cifrar en `127.0.0.1:4310`. Storia Studio inspecciona continuamente los registros de ingreso de `cloudflared` y muestra un aviso de diagnóstico en vivo con la **Service URL** exacta (`http://127.0.0.1:4310`) si la ruta configurada en tu panel de Cloudflare no coincide.
:::

### Acerca del descubrimiento de URL de túnel en `ngrok`
Al usar **ngrok**, Storia Studio consulta automáticamente la API local en vivo de ngrok (`http://127.0.0.1:4040/api/tunnels`) para emparejar el túnel HTTPS activo exacto que apunta al puerto de Storia, de modo que la URL de Studio y la URL de `/mcp` mostradas sean siempre precisas. Para **ChatGPT Web** y **Claude Web**, prefiere **Cloudflare Tunnel**, porque los dominios gratuitos `*.ngrok-free.*` sirven una página HTML intersticial de advertencia que bloquea el descubrimiento de metadatos OAuth 2.1.

---

## 4. Herramientas MCP de Auto Publisher (9 herramientas dedicadas)

![Centro de control IA y MCP](../assets/screenshots/ai-mcp-workspace.png)
*Generador de configuraciones MCP, control de auto-aprobación/perfil de herramientas y listado de las 9 herramientas de Auto Publisher.*

Además de las herramientas de línea de tiempo, elenco, assets, subtítulos, audio y exportación, Storia Studio expone **9 herramientas MCP de Auto Publisher** para que los agentes de IA puedan gestionar la distribución social de principio a fin:

| Herramienta MCP | Propósito |
|---|---|
| `publish_video` | Exporta (si es necesario), genera metadatos y publica de inmediato en una o más cuentas conectadas. |
| `schedule_video` | Programa un video en el Calendario de contenido en una marca de tiempo ISO-8601 específica o en la hora pico de interacción del Smart Scheduler con IA. |
| `cancel_publication` | Cancela una tarea pendiente, programada o en reintento antes de su publicación. |
| `connect_platform` | Inicia un flujo seguro de conexión OAuth 2.0 aprobado en el navegador (o una cuenta local de prueba Sandbox). |
| `disconnect_platform` | Elimina una cuenta conectada y borra sus credenciales cifradas *(solo desde el equipo de escritorio local)*. |
| `generate_metadata` | Genera títulos, captions, descripciones, hashtags, palabras clave y CTAs adaptados por plataforma (5 tonos, 6 idiomas). |
| `get_analytics` | Obtiene KPIs posteriores a la publicación (vistas, tiempo de visualización, retención, CTR, interacción, seguidores y videos destacados). |
| `get_queue` | Inspecciona las tareas de la cola persistente por estado junto con el estado de las cuentas conectadas. |
| `create_campaign` | Crea una campaña automatizada de varios días (p. ej., 20 videos en 30 días) usando cualquier preset de crecimiento. |

Consulta la **[Guía completa de Auto Publisher](./auto-publisher.md)** y la **[Guía para conectar cuentas sociales](./social-accounts-guide.md)** para ver todos los detalles.

---

## 5. Herramientas MCP de TTS y Hub de Modelos Hugging Face

Storia Studio expone **7 herramientas MCP dedicadas de TTS y Hub de Modelos** (**90 herramientas** en total) compatibles con los **12 proveedores TTS**:

| Herramienta MCP | Propósito |
|---|---|
| `list_tts_providers` | Lista los 12 proveedores TTS (`windows_sapi`, `macos_say`, `edge_tts`, `huggingface`, `gemini_tts`, `google_cloud_tts`, `elevenlabs`, `voicestudio`, `piper`, `kokoro`, `openai`, `custom_api`) y su estado. |
| `list_tts_voices` | Lista las voces disponibles por proveedor (en `huggingface`, devuelve únicamente los modelos y voces instalados localmente). |
| `inspect_tts_hub` | Inspecciona diagnóstico de hardware (GPU/VRAM, RAM, disco), Python/PyTorch/CUDA, estado de sesión HF (sin exponer tokens), modelos instalados, catálogo curado con puntuación y runtimes Python. |
| `search_huggingface_tts` | Busca modelos `text-to-speech` en Hugging Face filtrados por texto, idioma, orden y compatibilidad con tu hardware (`onlyCompatible`). |
| `inspect_huggingface_tts_model` | Inspecciona archivos, pesos, licencia, runtime y puntuación de compatibilidad de cualquier repositorio `autor/modelo`. |
| `generate_tts_voice` | Sintetiza narración en WAV `48 kHz` y la inserta en la línea de tiempo (admite `pitch`, `modelId`, `stylePrompt` y subtítulos Whisper opcionales). |
| `generate_tts_from_subtitles` | Sintetiza narración directamente desde los subtítulos del proyecto (`grouped` o `individual` sincronizado por bloque). |

---

## 6. Skills de dirección de arte visual y auditoría automatizada

Los agentes MCP acceden a las **107 skills visuales integradas** (9 estilos Insignia Storia + 98 estilos de cine Lemo-Opuscar en 15 categorías, documentación CC BY-NC 4.0):

- **`list_animation_styles({ collection, category, query, compact })`** — filtra por `collection` (`"all"`, `"storia"` u `"opuscar"`), categoría o texto. `compact` está activo por defecto en `"all"` / `"opuscar"` para ahorrar tokens.
- **`get_style_direction_guide({ styleId, filename })`** — devuelve la guía completa `SKILL.md` / `STYLE.md` íntegra (con adaptador nativo de ejecución para Storia Studio) o las guías globales de Opuscar (`opuscar-director.md`, `opuscar-technique.md`, `opuscar-credits.md`).
- **Reglas de auditoría visual (`audit.ts`):** detecta `text_shifted_by_camera_parallax` (títulos/HUD desplazados por paralaje de cámara), `repetitive_procedural_prop` (reutilización excesiva de props genéricos), `solo_host_monotony` (monotonía de presentador fijo cuando conviene un diagrama o escena) y `flat_framing_variety` (falta de variación de encuadres).
- **Fuentes disponibles:** `GET /api/fonts` expone tanto fuentes OFL incluidas como todas las fuentes importadas o descargadas desde **Ajustes › Fuentes**.

---

## 7. Límites de seguridad Zero-Trust

- **Bóveda cifrada de secretos (`AES-256-GCM`):** las claves de API de TTS, los tokens de túnel, las API keys de Publer/Buffer/Metricool y los tokens OAuth2 sociales se cifran en disco con una clave local de 256 bits (`~/.storia-studio/.vault.key`). Nunca se exponen en texto plano por REST.
- **Aislamiento estricto de administración local:** las modificaciones de credenciales, puentes, OAuth social, túneles, librerías, onboarding, idioma y actualizaciones exigen peticiones loopback directas desde `127.0.0.1` sin cabeceras de proxy ni de MCP (`403 Forbidden` en cualquier otro caso).
- **Restricción de disco en HTTP `/mcp`:** las herramientas de lectura/escritura arbitraria en el sistema de archivos del host están deshabilitadas sobre HTTP `/mcp` remoto.
- **Anti-SSRF y Anti-XSS:** las descargas externas validan HTTPS + DNS en cada salto de redirección; la descarga de fuentes gratuitas se limita a una allowlist explícita de CDNs HTTPS con verificación manual de redirecciones y *magic bytes*; los SVG subidos se sanitizan y sirven con cabeceras CSP en modo sandbox.

Consulta la **[Política de seguridad](./security.md)** completa y el **[Centro de ayuda y solución de problemas](./troubleshooting.md)**.

---

[← Arquitectura](./architecture.md) · [Siguiente: Releases y actualizaciones →](./releases-and-updates.md)
