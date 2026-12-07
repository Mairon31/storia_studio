# Centro de ayuda, FAQ y solución de problemas

¿Tienes algún problema con **Cloudflare Tunnel (`502 Bad Gateway`)**, **URLs de ngrok**, **inicios de sesión sociales OAuth 2.0**, **subidas a Instagram/Buffer/Metricool**, **exportaciones con FFmpeg**, **portadas de proyectos** o **conexiones IA con MCP**? Encuentra la causa exacta y la solución paso a paso a continuación.

::: tip Comando rápido de diagnóstico
Si ejecutas desde código fuente (o deseas una comprobación completa del entorno sobre Node.js, FFmpeg, codificadores GPU y Chromium de Playwright), ejecuta:
```bash
pnpm doctor
```
:::

---

## 1. Solución de problemas de Cloudflare Tunnel y ngrok

![Referencia de Service URL HTTP en Cloudflare Tunnel](../assets/screenshots/settings-remote-tunnel.png)
*Copia exactamente la **Service URL** HTTP mostrada en **Ajustes › Remoto (Túnel)** (por defecto `127.0.0.1:4310`) en tu ruta de Cloudflare Zero Trust para evitar `502 Bad Gateway`.*

### Error: Cloudflare Persistent Tunnel muestra `502 Bad Gateway`

**Síntoma:** Storia Studio indica que el túnel de Cloudflare está **Conectado**, los registros del túnel muestran `Registered tunnel connection`, pero al abrir tu dominio personalizado (p. ej., `https://sta.miraku.app`) aparece **HTTP 502 Bad Gateway**.

**Causa raíz:** En el **Cloudflare Zero Trust Dashboard**, el campo **Public Hostname → Service URL** del túnel apunta al protocolo o puerto equivocados; los casos más comunes son:
- `https://localhost:5173` *(protocolo `https://` incorrecto Y puerto de desarrollo de Vite en lugar del servidor de Storia)*
- `https://127.0.0.1:4310` *(el servidor local de Storia habla `HTTP` local sin cifrar, no `HTTPS`; Cloudflare se encarga de terminar TLS por ti)*

**Solución paso a paso:**
1. Abre **Ajustes → Remoto (Túnel)** en Storia Studio y selecciona **Cloudflare Tunnel → URL persistente (Token Zero Trust)**.
2. Copia la **Service URL** exacta que muestra Storia Studio — por defecto:
   ```text
   http://127.0.0.1:4310
   ```
   *(Si personalizaste `STORIA_SERVER_PORT`, utiliza ese puerto exacto con `http://`.)*
3. Abre [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/) → **Networks → Tunnels** → selecciona tu túnel → **Configure → Public Hostname**.
4. Edita la ruta de tu dominio y configura:
   - **Service Type:** `HTTP` *(¡NO `HTTPS`!)*
   - **URL:** `127.0.0.1:4310`
5. Haz clic en **Save hostname**. Los cambios se propagan en ~5 segundos y el monitor integrado de túneles de Storia Studio limpiará automáticamente el aviso de ruta incorrecta.

::: info Detección integrada de errores 502
Storia Studio analiza activamente los registros de configuración de ingreso de Cloudflare en tiempo real (`Updated to new configuration`) y muestra automáticamente una **Advertencia de ruta** en **Ajustes → Remoto (Túnel)** siempre que la Service URL configurada en Cloudflare Dashboard no coincida con el host y el puerto HTTP locales de Storia.
:::

---

### Error: ngrok devuelve una URL de túnel incorrecta o desactualizada

**Síntoma:** Al iniciar ngrok aparece una URL antigua o que no coincide con el endpoint HTTPS activo.

**Solución:**
1. Storia Studio consulta la API local de inspección en vivo de ngrok (`http://127.0.0.1:4040/api/tunnels`) y selecciona el túnel HTTPS exacto que reenvía al puerto activo de Storia.
2. Verifica que no quede ningún proceso huérfano antiguo de `ngrok` ejecutándose en el puerto `4040` desde otra terminal o aplicación.
3. Si tienes un dominio estático gratuito de ngrok (`your-name.ngrok-free.app`), ingrésalo en **Ajustes → Remoto (Túnel) → ngrok → Dominio estático**.
4. **¿Usas ChatGPT Web o Claude Web?** Prefiere **Cloudflare Tunnel** en lugar de dominios gratuitos `*.ngrok-free.*`, ya que el plan gratuito de ngrok inyecta una página HTML intersticial de advertencia que bloquea el descubrimiento de metadatos OAuth 2.1 en los conectores web de IA.

---

### Error: `401 Unauthorized` o `403 Forbidden` al guardar API Keys o ajustes del túnel

**Síntoma:** Intentar guardar una API Key de Publer/Buffer/Metricool, configurar una app OAuth, cambiar ajustes de idioma o iniciar/detener un túnel falla con `401` o `403`.

**Causa:** **Aislamiento de administración local Zero-Trust.** Las modificaciones administrativas sensibles se bloquean estrictamente cuando se accede a través de un túnel remoto (`*.trycloudflare.com`, dominio personalizado de Cloudflare o `ngrok`), incluso si tienes un Bearer Token válido o una cookie de sesión móvil.

**Solución:** Realiza los cambios de credenciales, OAuth y túneles directamente en el equipo local mediante:
- La **aplicación de escritorio de Storia Studio**, O
- `http://127.0.0.1:4310` / `http://localhost:5173` en la máquina local.

---

## 2. Errores de publicación social y OAuth 2.0

### Error: *"Esta plataforma/puente requiere un túnel HTTPS público activo"*

**Aplica a:** **Instagram Reels nativo**, **Buffer GraphQL API** y **Metricool API**.

**Causa:** Estas APIs no aceptan rutas locales de archivo; sus servidores en la nube deben descargar el MP4 desde una URL HTTPS accesible públicamente.

**Dos formas de solucionarlo:**
1. **Opción 1 (Más rápida — Seguir usando Buffer / Metricool / IG nativo):** Ve a **Ajustes → Remoto (Túnel)**, inicia un **Cloudflare Tunnel** (Quick Tunnel o Token persistente) y haz clic en **Reintentar** en la tarea fallida dentro de **Publicador → Cola**.
2. **Opción 2 (Sin túnel):** Conecta **Publer API** en **Cuentas → Publer · Buffer · Metricool**. Publer sube tu MP4 directamente mediante subida binaria multipart (`<= 200 MB`) sin requerir ningún túnel.

---

### Error: Google / YouTube `Error 403: access_denied`

**Causa:** Tu aplicación OAuth de Google Cloud sigue en estado *Testing* y tu dirección de Gmail no figura como usuario de prueba aprobado.

**Solución:**
1. Abre [Google Cloud Console](https://console.cloud.google.com/) → **Google Auth Platform → Audience** (o *OAuth consent screen*).
2. En **Test users**, agrega la dirección exacta de Gmail con la que estás iniciando sesión.
3. Guarda y haz clic nuevamente en **Conectar con OAuth** en Storia Studio.

---

### Error: YouTube `quotaExceeded` (HTTP 403)

**Causa:** YouTube Data API v3 otorga `10,000` unidades/día a proyectos nuevos, y cada subida de video consume `1,600` unidades (~6 subidas/día).

**Solución:**
- Espera hasta que la cuota se reinicie a las **00:00 Pacific Time (PT)**, O
- Mantén el **Límite diario de publicaciones** de tu cuenta de YouTube en `6` dentro de **Cuentas** para que las Campañas distribuyan las subidas de forma segura a lo largo de los días, O
- Envía una solicitud gratuita de aumento de cuota en Google Cloud Console → *YouTube Data API v3 → Quotas*.

---

### Error: OAuth `redirect_uri_mismatch`

**Causa:** La Redirect URI enviada por Storia Studio no coincide carácter por carácter con la Redirect URI registrada en Google / Meta / TikTok / X / LinkedIn / Pinterest.

**Solución:**
1. Abre **Cuentas → OAuth 2.0 Nativo Directo** en Storia Studio y haz clic en **Copiar Redirect URI**.
2. Fíjate en la diferencia exacta entre:
   - `http://localhost:5173/api/publisher/oauth/callback` *(desarrollo Vite)*
   - `http://127.0.0.1:4310/api/publisher/oauth/callback` *(Escritorio / servidor compilado)*
   - `https://<tu-dominio>/api/publisher/oauth/callback` *(Cloudflare Tunnel persistente)*
3. Pega esa cadena **exacta** (sin barra final `/`, mismo `http` vs `https` y puerto exacto) en tu portal de desarrolladores, guarda y vuelve a intentarlo.

---

### Error: Meta / Instagram *"No linked Instagram Business account found"*

**Causa:** La Graph API oficial de Instagram solo admite cuentas **Profesionales (Empresa o Creador)** que estén **vinculadas a una Página de Facebook**, y debes marcar las casillas tanto de la Página como de Instagram en el diálogo de inicio de sesión de Meta.

**Solución:**
1. En la app móvil de Instagram, cambia a una **Cuenta Profesional** (*Empresa* o *Creador*).
2. Vincúlala a una **Página de Facebook** de tu propiedad (*Página de Facebook → Configuración → Cuentas vinculadas → Instagram*).
3. En Storia Studio, haz clic de nuevo en **Conectar con OAuth** y pulsa **Editar configuración anterior** en la ventana emergente de Meta para asegurarte de que **todas las Páginas y cuentas de Instagram** estén seleccionadas.

---

### Error: TikTok `unaudited_client_can_only_post_to_private_accounts`

**Causa:** TikTok restringe las aplicaciones de desarrollador no aprobadas a publicar videos privados (`SELF_ONLY`) hasta que TikTok apruebe la auditoría de tu Content Posting API.

**Solución:**
- Configura la visibilidad de publicación en **Privado** mientras pruebas tu aplicación de TikTok Developer, O
- Usa **Publer API** en **Cuentas → Publer · Buffer · Metricool** para publicar videos públicos de TikTok de inmediato sin esperar la revisión de TikTok.

---

### Error: La cuenta muestra `Expirado` o `Por expirar`

**Solución:**
1. Abre **Cuentas** y haz clic en **Validar / Renovar** en la tarjeta de la cuenta afectada.
2. Si el refresh token fue revocado (o un token de 60 días de Meta caducó sin volver a iniciar sesión), haz clic en **Conectar con OAuth** (para cuentas nativas) o **Sincronizar canales** (para Publer / Buffer / Metricool) para renovar la sesión sin perder tus publicaciones programadas.

---

## 3. Editor, portadas de proyectos y problemas de exportación FFmpeg

![Ajustes del codificador FFmpeg GPU/CPU](../assets/screenshots/export-modal.png)
*Verifica el codificador detectado (`Auto (h264_nvenc)` o cambia a CPU `libx264`), *workers* y masterización `-16 LUFS` en **Exportar video (`Ctrl + E`)**.*

### Las tarjetas de proyecto muestran un marcador de posición en lugar de una portada

**Por qué ocurre:** Los proyectos existentes creados antes de añadir las Portadas automáticas (o creados mediante MCP sin abrir el Editor) aún no tienen un archivo `cover.png` guardado.

**Solución:**
- Abre el proyecto en el **Editor**: Storia Studio captura automáticamente una portada nítida desde WebGL2 en cuestión de segundos.
- O haz clic en **Miniatura / Portada** en la barra superior del Editor para generar y personalizar explícitamente una portada en `9:16`, `16:9` o `1:1`.

---

### La exportación FFmpeg falla o arroja errores del codificador GPU (`NVENC` / `VideoToolbox` / `VAAPI`)

**Solución:**
1. Confirma que FFmpeg esté instalado y disponible en tu `PATH`: ejecuta `ffmpeg -version` en una terminal.
2. En **Exportar MP4 (`Ctrl + E`)**, configura el **Codificador** en **Auto** (o explícitamente en **CPU `libx264`** si el controlador de tu GPU está desactualizado o trabajas dentro de una máquina virtual).
3. Si falta Playwright Chromium para la exportación headless 1:1, ejecuta:
   ```bash
   npx playwright install chromium
   ```

---

### El audio importado no se reproduce en macOS (`.ogg`, `.opus`, `.aiff`, `.caf`)

Storia Studio detecta automáticamente los formatos de audio incompatibles con WebKit y los transcodifica a `WAV 48 kHz estéreo` al importarlos mediante FFmpeg. Si un archivo antiguo no se reproduce, confirma que `ffmpeg` esté instalado (`brew install ffmpeg`) y vuelve a importar el clip en la pestaña **Audio**.

---

## 4. Problemas de conexión con IA y MCP

![Verificación del token Bearer y endpoint /mcp](../assets/screenshots/settings-network.png)
*Comprueba **Habilitar endpoint remoto `/mcp`** y copia o rota tu token `storia_mcp_...` en **Ajustes › Red local (LAN)**.*

### El cliente de IA muestra `401 Unauthorized` en `/mcp`

**Solución:**
1. Abre **Ajustes → Red Local (LAN)** y copia el **Token de seguridad MCP** actual (`storia_mcp_...`).
2. Verifica que la cabecera de tu cliente utilice el formato exacto:
   ```text
   Authorization: Bearer storia_mcp_...
   ```
3. Si regeneraste el token, actualiza la configuración de tu cliente de IA (`claude mcp`, `opencode.json`, `mcp_config.json` o `~/.codex/config.toml`) y reinicia el cliente.

---

### Un conector web de IA (ChatGPT / Claude Web / Gemini) no puede alcanzar `/mcp`

**Lista de verificación:**
1. **Habilitar endpoint remoto `/mcp` (Streamable HTTP)** está **ACTIVADO** en **Ajustes → Red Local (LAN)**.
2. **Cloudflare Tunnel** está **en ejecución** (evita dominios gratuitos `*.ngrok-free.*` para conectores web).
3. Si usas un **Cloudflare Tunnel persistente**, confirma que la Service URL en Cloudflare Dashboard sea `http://127.0.0.1:4310` (consulta la Sección 1 arriba).
4. Pega la URL completa terminada en **`/mcp`** (p. ej., `https://sta.miraku.app/mcp`).

---

## 5. Problemas con la Suite TTS y el Hub de Modelos (BETA)

![Diagnóstico de hardware en TTS Model Hub](../assets/screenshots/tts-model-hub.png)
*Revisa GPU/VRAM, versión de `PyTorch` (`+cpu` vs CUDA), `FFmpeg`/`eSpeak` e insignias de compatibilidad en **Ajustes › TTS Model Hub**.*

### Un repositorio aparece como *Incompatible* (`.gguf` o sin `config.json` raíz)

**Causa:** Los repositorios empaquetados para motores C++ externos (como colecciones `.gguf` de `audio.cpp` o `tts.cpp`) o pesos sueltos sin `config.json` de Transformers en la raíz no pueden ejecutarse directamente con el motor Python local de Storia Studio.

**Solución:** Instala modelos desde **Ajustes › Hub de Modelos TTS › Recomendados** (como `hexgrad/Kokoro-82M`, `facebook/mms-tts-spa`, `Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice` o `ResembleAI/chatterbox`) o usa **ONNX Rápido** (`Piper` / `Kokoro-82M`).

---

### Un modelo neuronal marca *Ajustado* teniendo una GPU NVIDIA

**Causa:** Tu entorno Python tiene instalado `torch` solo para CPU (`torch ...+cpu`) en lugar de la compilación con CUDA, por lo que los modelos PyTorch se ejecutan en CPU.

**Solución:**
- Instala la rueda de PyTorch con soporte CUDA compatible con tu driver NVIDIA en tu entorno Python, O
- Usa motores **ONNX** (**Kokoro-82M ONNX**, **Piper ONNX**) o **Edge-TTS (`$0`)**, que sintetizan en milisegundos sin requerir PyTorch CUDA.

---

### Un modelo Gated de Hugging Face falla con `HTTP 401` / `403`

**Solución:**
1. Abre la página del modelo en Hugging Face y acepta los términos de su licencia.
2. Genera un token de lectura (**Read**) en [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens).
3. En **Ajustes › Hub de Modelos TTS**, haz clic en **Conectar Hugging Face**, pega tu token `hf_...` y pulsa **Guardar y verificar**.

---

### Instalar o desinstalar runtimes Python TTS

Abre **Ajustes › Hub de Modelos TTS › Runtimes** para **Instalar** o **Borrar** motores individuales (`edge-tts`, `piper-tts`, `kokoro-onnx`, `transformers`, `qwen-tts`, `chatterbox-tts`, `parler-tts`, `kittentts`, `f5-tts`) en 1 clic sin afectar librerías compartidas como `torch` o `numpy`. Consulta **[Suite TTS y Hub de Modelos](./tts-and-model-hub.md)**.

---

## 6. Idioma, copias de seguridad y recuperación segura

![Selector de idioma y tema en Ajustes](../assets/screenshots/settings-interface.png)
*Cambia entre **English**, **Español**, **Português** y **Français** o alterna entre tema claro y oscuro en **Ajustes › Interfaz e idioma**.*

### Cambiar de idioma (soporte multilenguaje al 100 %)
Storia Studio está **100 % localizado** en **English (`en`)**, **Español (`es`)**, **Português (`pt`)** y **Français (`fr`)**, incluyendo el Workspace Shell, el Editor, Auto Publisher, el Calendario, Analíticas, Cuentas, la bandeja de escritorio y la documentación. Cambia en cualquier momento desde el **selector de idioma** en la barra superior o en **Ajustes → Interfaz e Idioma**.

### Qué respaldar antes de cambiar de equipo
Haz una copia de seguridad de estas tres ubicaciones juntas:

| Elemento | Ubicación por defecto | Propósito |
|---|---|---|
| **Proyectos y exportaciones** | `<dataDir>/projects/` | Todos los archivos `project.json`, assets, portadas y MP4 exportados |
| **Base de datos del Publicador** | `<modelsDir>/config/publisher.db` | Cuentas conectadas, calendario, campañas, cola y analíticas |
| **Clave maestra de cifrado** | `~/.storia-studio/.vault.key` | **Requerida** para descifrar las API keys y tokens OAuth guardados en `publisher.db` y `connectivity.json` |

::: danger Mantén `.vault.key` en privado y respaldado
- **Nunca subas a Git ni compartas `~/.storia-studio/.vault.key`**: descifra tus API keys y tokens OAuth locales.
- Si copias `publisher.db` a un equipo nuevo **sin** `.vault.key`, los tokens guardados anteriormente no podrán descifrarse y simplemente tendrás que volver a ingresar tus API keys / reconectar tus cuentas OAuth.
:::

---

## 7. ¿Sigues necesitando ayuda?

- **Soporte de la comunidad (Discord):** únete a nuestro servidor oficial en [discord.gg/ahJM3hyFWr](https://discord.gg/ahJM3hyFWr) y comparte la salida de `pnpm doctor` junto con cualquier línea de error de **Ajustes → Remoto (Túnel)** o **Publicador → Cola**.
- **Reportes de errores:** abre un issue en GitHub con tu sistema operativo, versión de Storia Studio, pasos para reproducirlo y registros saneados *(¡nunca pegues API keys ni `.vault.key`!)*.

---

[← Guía de cuentas sociales](./social-accounts-guide.md) · [Tutorial de MCP →](./mcp-tutorial.md)
