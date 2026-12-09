# Tutorial paso a paso: Crea un video completo con IA vía MCP

Con **Storia Studio MCP** puedes darle un guion y una dirección visual a tu agente de IA favorito (**Gemini Web**, **ChatGPT Web**, **Claude Web / Desktop**, **Claude Code CLI**, **OpenAI Codex CLI**, **OpenCode**, **Google Antigravity** o **Cursor**) para que **monte todo el video en vivo dentro de tu editor**: escenas, personajes articulados, encuadres de cámara, narración TTS, subtítulos sincronizados, música con *ducking*, efectos de sonido, auditoría visual fotograma a fotograma y exportación final a MP4.

---

## Resultado real de una prueba

Este video vertical (`9:16`, 1m 22s) fue montado con el flujo de producción de **Storia Studio** a partir de un guion narrativo:

<ShortsDemoCard
  video-id="z7JmIlhiaOs"
  title="La máquina del tiempo que te impide regresar"
  subtitle="Prueba real ensamblada en Storia Studio — narrativa animada 9:16 con subtítulos dinámicos, ritmo visual, música y SFX."
/>

---

## Paso 1 — Prepara Storia Studio en tu equipo

![Ajustes — Red local LAN y token Bearer MCP](../assets/screenshots/settings-network.png)
*Activa **Streamable HTTP (`/mcp`)**, verifica el token Bearer enmascarado y consulta direcciones locales/LAN en **Ajustes › Red local (LAN)**.*

![Centro de control IA y MCP](../assets/screenshots/ai-mcp-workspace.png)
*En **IA y MCP** elige tu cliente de IA, perfil de herramientas (`Optimizado` de 37 o completo) y copia la configuración JSON/TOML o el prompt completo.*

1. Abre **Storia Studio Desktop** (o ejecuta `pnpm dev` si trabajas desde código fuente).
2. Abre **Ajustes › Red Local (LAN)** y confirma que:
   - **Habilitar endpoint remoto `/mcp` (Streamable HTTP)** esté activado.
   - **Exigir Bearer Token para conexiones remotas MCP** esté activado (recomendado).
3. Copia o mantén a mano tu **Token de seguridad MCP** (`storia_mcp_...`) desde esa misma pantalla: lo necesitarás para autorizar a tu IA.

---

## Paso 2 — Conecta tu agente de IA (Elige SIN túnel o CON túnel)

![Ajustes — Túnel remoto Cloudflare y ngrok](../assets/screenshots/settings-remote-tunnel.png)
*Para agentes web (ChatGPT, Claude, Gemini), configura **Cloudflare Tunnel** o **ngrok** en **Ajustes › Remoto (Túnel)** y copia la **Service URL** HTTP exacta (por defecto `http://127.0.0.1:4310`).*

Decide según dónde corre tu asistente de IA:

| Escenario | Opción recomendada | Clientes ideales |
|---|---|---|
| **Tu IA corre en el mismo PC que Storia Studio** | **Opción A — Sin túnel (Local)** | Claude Code CLI, Claude Desktop, Codex CLI, OpenCode, Google Antigravity, Cursor / VS Code |
| **Tu IA está en la web o en otro dispositivo** | **Opción B — Con túnel HTTPS (Remoto)** | Gemini Web, ChatGPT Web, Claude Web, o CLI remoto desde otra máquina |

---

### Opción A — Sin túnel (Conexión local en el mismo equipo)

No necesitas internet ni túneles externos. Tienes dos formas equivalentes:

#### A1. Por HTTP local (`http://localhost:4310/mcp`) — Más rápida y sin rutas de archivos
Solo necesitas el endpoint local `http://localhost:4310/mcp` y tu Bearer Token (`storia_mcp_...`).

::: code-group

```bash [Claude Code CLI]
claude mcp add --transport http storia-studio "http://localhost:4310/mcp" \
  --header "Authorization: Bearer TU_TOKEN_MCP"
```

```toml [Codex CLI (~/.codex/config.toml)]
[mcp_servers.storia_studio]
url = "http://localhost:4310/mcp"

[mcp_servers.storia_studio.http_headers]
Authorization = "Bearer TU_TOKEN_MCP"
```

```json [OpenCode (opencode.json)]
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "storia_studio": {
      "type": "remote",
      "url": "http://localhost:4310/mcp",
      "headers": {
        "Authorization": "Bearer TU_TOKEN_MCP"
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
        "Authorization": "Bearer TU_TOKEN_MCP"
      }
    }
  }
}
```

:::

#### A2. Por `stdio` local (acceso directo por proceso hijo)
Ideal para **Claude Desktop**, **Cursor**, **Codex** u **OpenCode** si trabajas desde el repositorio compilado (`pnpm build`). Copia la configuración exacta generada automáticamente para tu equipo en **Ajustes › MCP para IAs › Modo: Local stdio**.

```json
{
  "mcpServers": {
    "storia_studio": {
      "command": "node",
      "args": ["/ruta/a/storia_studio/apps/mcp/dist/index.js"],
      "env": {
        "STORIA_SERVER_URL": "http://localhost:4310"
      }
    }
  }
}
```

---

### Opción B — Con túnel HTTPS (Gemini Web, ChatGPT Web, Claude Web o CLI remoto)

1. En Storia Studio abre **Ajustes › Remoto (Túnel)**.
2. Selecciona **Cloudflare Tunnel (Recomendado IA)**:
   - Si no está instalado, pulsa **Instalar cloudflared** (se descarga automáticamente en `models/bin/`).
   - Elige **Quick Tunnel gratis** (URL temporal instantánea `https://xxxx.trycloudflare.com`) o **URL Persistente (Zero Trust Named Tunnel Token)** si quieres siempre el mismo dominio.
3. Pulsa **Activar túnel ahora** y copia la **URL MCP para IA** (`https://<tu-tunel>/mcp`).

> **Importante sobre ngrok gratuito:** los dominios `*.ngrok-free.*` inyectan una pantalla HTML de advertencia que bloquea el descubrimiento OAuth 2.1 en **ChatGPT Web** y **Claude Web**. Usa **Cloudflare Tunnel** para conectores web. Si usas ngrok con clientes CLI, añade `--header "ngrok-skip-browser-warning: true"` (Storia lo añade automáticamente en sus snippets).

#### Conectar según tu plataforma

- **Gemini Web:** agrega un nuevo servidor MCP personalizado pegando `https://<tu-tunel>/mcp`. Al abrirse la pantalla de autorización **Storia Studio · OAuth 2.1**, pega tu **Token de seguridad MCP** y pulsa **Autorizar acceso**.
- **ChatGPT Web:** activa *Developer Mode* en **Settings › Apps & Connectors**, crea un conector con `https://<tu-tunel>/mcp` en modo **OAuth**, y aprueba con tu Token MCP en la pantalla de consentimiento.
- **Claude Web / Claude Desktop:** ve a **Settings › Connectors › Add custom connector**, pega `https://<tu-tunel>/mcp` y completa el login OAuth 2.1 con tu Token MCP.
- **Claude Code CLI (remoto con OAuth 2.1 automático):**
  ```bash
  claude mcp add --transport http storia-studio "https://<tu-tunel>/mcp"
  ```
- **Codex CLI / OpenCode / Antigravity (remoto):** abre **Ajustes › MCP para IAs**, selecciona tu cliente + **Modo: Túnel HTTPS** y pulsa **Copiar Config**.

---

## Paso 3 — Verifica la conexión con un mensaje rápido

Antes de enviar el guion completo, confirma que el agente ve tus herramientas MCP escribiendo:

```text
Verifica la conexión con el servidor MCP storia_studio llamando a list_animation_styles, list_tts_providers, inspect_tts_hub y list_projects.
Dime cuántos estilos visuales, proveedores TTS, modelos de Hugging Face instalados y proyectos ves disponibles.
```

Si responde listando los **107 estilos** (9 Insignia Storia + 98 Lemo-Opuscar), los **12 proveedores TTS** y tus proyectos actuales, el puente en vivo está listo.

---

## Paso 4 — Prompt maestro con tu guion (listo para copiar y pegar)

> **Truco profesional:** en **Ajustes › MCP para IAs** puedes copiar primero el **Prompt estructurado completo** (que enseña a la IA todas las herramientas disponibles) y luego pegar el siguiente prompt con tu guion y preferencias:

```markdown
Quiero que produzcas y montes un video completo en Storia Studio usando las herramientas MCP de `storia_studio`.

## Configuración del proyecto
- **Nombre del proyecto:** [Ej: paradoja_maquina_del_tiempo]
- **Formato y calidad:** 9:16 vertical (1080p, 30 FPS) — [cambia a 16:9 si es horizontal]
- **Estilo visual:** [Elige uno Insignia: storia_editorial | a4_cozy | a5_historical | c1_stylized_3d | c2_kurzgesagt | c5_paper_cutout | c6_scitech_infographic | c7_editorial_cutaway | c10_hybrid_2d3d — o cualquiera de los 98 estilos Lemo-Opuscar, ej.: opuscar_blueprint | opuscar_ink_wash]
- **Narración (TTS):** [Ej: edge_tts / huggingface / gemini_tts / google_cloud_tts / windows_sapi / piper / kokoro / elevenlabs, idioma español, velocidad 1.0]
- **Subtítulos:** Estilo dinámico palabra por palabra (karaoke legible dentro de zonas seguras de Reels/Shorts)
- **Música y SFX:** Música de fondo acorde al tono con auto-ducking bajo la voz + SFX sutiles en transiciones y golpes narrativos

## Guion completo
"""
[PEGA AQUÍ TU GUION COMPLETO, DIVIDIDO POR IDEAS O PÁRRAFOS]
"""

## Instrucciones de dirección obligatorias
1. Primero llama a `list_animation_styles` (`collection`: `"storia"` u `"opuscar"`) y `get_style_direction_guide` del estilo elegido (más `opuscar-director.md` y `opuscar-technique.md` si es de Opuscar) para aplicar su skill completa de dirección de arte.
2. Llama a `list_tts_providers` y `list_tts_voices` (o `inspect_tts_hub` si usas modelos de Hugging Face) para confirmar qué voces están instaladas y listas.
3. Consulta `recommend_style_audio` (o `search_audio_library`) para elegir música y efectos coherentes con el tono del guion.
4. Divide el guion en escenas con buen ritmo (2.5s a 5s por plano), variando encuadres (`wide`, `medium`, `closeup`), creando SVGs originales integrados con `create_svg_asset` (el elenco es opcional — omite personajes con `cast: []` cuando convengan diagramas, cortes o entornos) y transiciones limpias.
5. Genera o inserta la narración, sincroniza los subtítulos y aplica ducking automático a la música.
6. **Control de calidad visual obligatorio:**
   - Ejecuta `audit_project` y corrige cualquier advertencia de solapamiento, zonas seguras o audio.
   - Llama a `capture_frame` en al menos 3 momentos clave (inicio, desarrollo y cierre) para inspeccionar visualmente los fotogramas reales y pulir composición, tamaño de texto o contraste si algo no se ve profesional.
7. Avísame cuando el montaje esté listo en el editor para revisarlo en vivo (no exportes todavía hasta que te dé luz verde, o exporta MP4 si te lo pido).
```

---

## Paso 5 — Itera y pule el video en vivo

Como Storia Studio sincroniza los cambios por **WebSocket en tiempo real**, puedes ver el resultado al instante en el viewport y pedir ajustes conversacionales:

- *"Haz un `capture_frame` en el segundo 14 y dime si el personaje tapa los subtítulos."*
- *"Cambia el estilo global del proyecto a `c5_paper_cutout` y baja la música a -12 dB."*
- *"En la escena 3 cambia el encuadre a `closeup`, agrega un efecto de zoom lento y pon un SFX de reloj."*
- *"Ya me gusta como quedó: ejecuta `start_export` en 1080p a 30 FPS."*

---

## Resumen rápido de seguridad

Al conectar una IA por túnel remoto (`/mcp`), Storia Studio mantiene activo su modelo **Zero-Trust**:
- La IA **nunca** puede leer tus API Keys ni la bóveda cifrada (`AES-256-GCM`).
- Las herramientas de lectura/escritura directa del disco del host están bloqueadas sobre HTTP `/mcp`.
- Puedes revocar todas las sesiones OAuth 2.1 o rotar el Bearer Token en 1 clic desde **Ajustes › Red Local (LAN)**.

---

[← Guía del editor](./editor-guide.md) · [Referencia técnica MCP y túneles →](./mcp-and-remote.md)
