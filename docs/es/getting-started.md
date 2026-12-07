# Primeros pasos e instalación

Esta guía cubre todo lo necesario para instalar **Storia Studio** correctamente en **Windows**, **macOS** o **Linux**, verificar los requisitos del equipo y exportar tu primer video.

---

## 1. Requisitos previos del sistema

Antes de abrir Storia Studio por primera vez, asegúrate de contar con estas dos dependencias esenciales en tu equipo:

| Herramienta | Requerido | Para qué se usa |
|---|---|---|
| **Node.js `>= 22.0.0`** | **Sí** | Ejecuta el motor local de Storia Studio (servidor, librerías, MCP y exportador). |
| **FFmpeg y `ffprobe`** | **Sí** | Exportación MP4 (GPU NVENC / CPU), masterización `-16 LUFS`, transcodificación de audio y detección de duraciones. |
| **Playwright Chromium** | **Sí (para exportar MP4)** | Renderiza los fotogramas WebGL2 1:1 en segundo plano y habilita `capture_frame`. |
| **Python `3.10+`** | *Opcional* | Solo si deseas transcripción offline con `faster-whisper` o voces neuronales locales (`Piper` / `Kokoro`). |

### Instalación rápida de Node.js 22 y FFmpeg

::: code-group

```powershell [Windows (PowerShell)]
winget install OpenJS.NodeJS.LTS
winget install Gyan.FFmpeg
```

```bash [macOS (Homebrew)]
brew install node@22 ffmpeg
```

```bash [Linux (Ubuntu / Debian)]
sudo apt-get update
sudo apt-get install -y ffmpeg curl
# Instala Node.js 22 LTS (por ejemplo mediante nvm o NodeSource)
```

:::

> **Nota para macOS:** Storia Studio enriquece automáticamente el `PATH` al abrirse desde Finder (`/opt/homebrew/bin`, `/usr/local/bin`, `nvm`, `volta`, `fnm`), así que `node` y `ffmpeg` instalados con Homebrew o nvm se detectan sin configuración extra.

---

## 2. Instalación Desktop (Recomendada)

Descarga el instalador para tu sistema operativo desde la pestaña **Releases** del repositorio en GitHub:

| Sistema operativo | Paquetes disponibles | Notas rápidas |
|---|---|---|
| **Windows (`x64`)** | `*-setup.exe` (NSIS), `*.msi` y `storia-launcher-windows-x64.exe` | Ejecuta el `.exe` o `.msi`. Si SmartScreen muestra aviso por ser una compilación sin certificado pago, pulsa *Más información › Ejecutar de todas formas* y valida el hash en `SHA256SUMS.txt`. |
| **macOS (`arm64` Apple Silicon / `x64` Intel)** | `*.dmg`, `*.app.tar.gz` y `storia-launcher-macos-*` | Abre el `.dmg` y arrastra **Storia Studio** a *Aplicaciones*. Si macOS bloquea la primera apertura por Gatekeeper, haz clic derecho › **Abrir** (o *Ajustes del Sistema › Privacidad y seguridad › Abrir igualmente*). |
| **Linux (`x64`)** | `*.AppImage`, `*.deb`, `*.rpm` y `storia-launcher-linux-x64` | En `.AppImage`, otorga permisos antes de abrirlo: `chmod +x *.AppImage`. |

### Canales disponibles
- **Estable (`v*`):** recomendado para producción diaria.
- **Nightly (`nightly`):** compilación automática en cada commit de `master`. Puedes cambiar entre **Estable** y **Nightly** en cualquier momento desde **Ajustes › Actualizaciones** y actualizar los archivos internos con reinicio automático en 1 clic.

---

## 3. Asistente de Primer Inicio (Onboarding)

![Asistente de Primer Inicio en 6 pasos de Storia Studio](../assets/screenshots/onboarding-wizard.png)
*Paso 1 del asistente guiado (Onboarding) con diagnóstico automático de CPU/RAM, FFmpeg, encoder GPU (`h264_nvenc`), Python, idioma, tema y formato por defecto.*

![Ajustes — Personalización de Interfaz e Idioma](../assets/screenshots/settings-interface.png)
*Cambia el idioma (`EN`, `ES`, `PT`, `FR`), tema claro/oscuro, densidad visual, atajos, zonas seguras y formas de onda en **Ajustes › Interfaz e idioma**.*

La **primera vez** que abres Storia Studio Desktop se ejecuta un asistente guiado de 6 pasos:

1. **Bienvenida y diagnóstico:** detecta CPU, RAM, FFmpeg, aceleración GPU NVENC y Python; elige tema (oscuro/claro), idioma y formato/resolución/FPS por defecto (`9:16`, `16:9` o `1:1`).
2. **Carpetas de datos:** conserva las rutas nativas del sistema operativo o elige carpetas personalizadas para **Proyectos**, **Modelos IA / Caché** y una **Carpeta personal de Assets** opcional.
3. **Librerías gratuitas:** activa las bibliotecas públicas sin API Key (`Openverse`, `Iconify`, `Wikimedia Commons`, `Internet Archive`, `Game & Pixel Art Sprites`, `OpenMoji` y `Storia SVG Backgrounds`).
4. **Voz TTS y Whisper:** selecciona tu proveedor de voz predeterminado, tamaño del modelo Whisper y descarga opcional en 1 clic de voces neuronales offline (`Piper` / `Kokoro`).
5. **Red local, túneles y MCP:** elige modo privado (`localhost`) o red Wi-Fi local (`LAN`), instala opcionalmente `cloudflared` (recomendado) o `ngrok` y revisa tu Bearer Token / OAuth 2.1.
6. **Resumen:** crea opcionalmente un proyecto de muestra y guarda la configuración en `onboarding.json` y `~/.storia-studio/desktop-bootstrap.json`.

> Puedes volver a abrir el asistente cuando quieras desde **Ajustes › Sistema › Abrir asistente**.

---

## 4. Tu primer video en 3 minutos

1. **Crea un proyecto** desde el panel inicial eligiendo formato (`9:16` para Shorts/Reels, `16:9` para YouTube o `1:1`).
2. **Elige un estilo integral** en la pestaña **Estilos** (ej. *Storia Editorial*, *Paper Cutout*, *Kurzgesagt Vector* o *Retro PSX 1998*).
3. **Agrega audio y narración:**
   - En la pestaña **Audio**, importa tus propios archivos (`MP3`, `WAV`, `M4A`, `AIFF`, `OGG`, `FLAC`) arrastrándolos o con el selector nativo, o busca SFX/música libre en Openverse/Wikimedia.
   - En la pestaña **Voz TTS**, sintetiza narración offline o en la nube y genera subtítulos sincronizados en la pestaña **Subs**.
4. **Revisa en la vista previa a 60 FPS** (barra espaciadora para reproducir/pausar) o delega el montaje completo a tu IA siguiendo el **[Tutorial paso a paso de MCP](./mcp-tutorial.md)**.
5. **Exporta en MP4** pulsando `Ctrl + E` (o el botón **Exportar**): elige resolución (`1080p`, `2K`, `4K`), FPS y codificador (`auto` usará NVENC si tienes GPU NVIDIA o `libx264` en CPU) con masterización de audio a **`-16 LUFS`**.

---

## 5. Instalación desde código fuente (Desarrollo)

![Panel de proyectos de Storia Studio con portadas WebGL2](../assets/screenshots/home-dashboard.png)
*Panel principal de **Proyectos** con portadas WebGL2 capturadas automáticamente y plantillas rápidas `9:16`, `16:9` y `1:1`.*

```bash
# 1. Clonar el repositorio
git clone https://github.com/Mairon31/storia_studio.git
cd storia_studio

# 2. Instalar dependencias (Node >= 22 y pnpm 11)
pnpm install

# 3. Compilar todos los paquetes del workspace
pnpm build

# 4. Verificar entorno (Node, FFmpeg, GPU NVENC, Chromium)
pnpm doctor

# 5. (Opcional) Crear proyecto de demostración
pnpm seed:demo

# 6. Iniciar el editor (localhost:5173) y servidor local (localhost:4310)
pnpm dev
```

### Comandos útiles del monorepo

```bash
# Verificación de tipos y suite completa de pruebas
pnpm typecheck
pnpm test

# Exportar un proyecto directamente desde la terminal
pnpm export --project demo_episodum_paradox --resolution 1080p --fps 30 --encoder auto

# Iniciar el servidor MCP local por stdio
pnpm start:mcp
```

---

## 6. Variables de entorno (Opcionales)

Todos los valores por defecto funcionan sin configuración manual. Para sobrescribir rutas o puertos en desarrollo, usa variables de entorno o un archivo `.env` local (nunca lo subas a Git):

| Variable | Valor por defecto | Descripción |
|---|---|---|
| `STORIA_SERVER_HOST` | `127.0.0.1` | Interfaz de escucha (`0.0.0.0` para LAN). |
| `STORIA_SERVER_PORT` | `4310` | Puerto HTTP/WebSocket del servidor local. |
| `STORIA_DATA_DIR` | Raíz del repo / AppData en Desktop | Directorio raíz para `projects/` y `models/`. |
| `STORIA_PROJECTS_DIR` | `<dataDir>/projects` | Carpeta de proyectos y exportaciones MP4. |
| `STORIA_MODELS_DIR` | `<dataDir>/models` | Modelos TTS, caché de librerías, `user-audio/` y configuración. |
| `STORIA_VAULT_KEY_PATH` | `~/.storia-studio/.vault.key` | Clave maestra `AES-256-GCM` fuera del repositorio. |
| `STORIA_MCP_TOKEN` | *(generado automáticamente)* | Token Bearer estático opcional para `/mcp`. |

---

## 7. Solución rápida de problemas frecuentes

| Síntoma | Causa habitual | Solución |
|---|---|---|
| **FFmpeg no detectado al exportar** | `ffmpeg` no está instalado o no está en el `PATH`. | Instálalo con `winget` / `brew` / `apt` y reinicia Storia Studio. |
| **El puerto `4310` ya está ocupado** | Otra instancia del servidor sigue abierta en segundo plano. | Cierra la app desde la bandeja del sistema (*Salir*) o cambia el puerto en **Ajustes › Red Local (LAN)**. |
| **Un archivo `.ogg` o `.aiff` no sonaba en macOS** | Safari/WKWebView no decodifica ciertos códecs sin transcodificar. | Desde `v0.2.1`, Storia Studio transcodifica automáticamente formatos incompatibles a WAV 48 kHz al importarlos si FFmpeg está disponible. |
| **Antivirus marca el instalador sin firma** | Falso positivo heurístico en binarios Tauri/NSIS sin certificado pago. | Verifica el SHA-256 con `SHA256SUMS.txt` del release o usa el instalador `.msi` en Windows. |

---

[← Volver al inicio](./index.md) · [Siguiente: Guía rápida del editor →](./editor-guide.md)
