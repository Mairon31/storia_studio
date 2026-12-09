<div align="center">

<img src="../../apps/desktop/src-tauri/icons/icon.png" alt="Storia Studio" width="112" height="112" />

# Storia Studio

**Estudio *local-first* de edición de video 2D y Retro, animación y Auto Publishing multiplataforma, impulsado por un motor WebGL2 a 60 FPS, 107 estilos de arte visual y dirección IA (9 Insignia + 98 Lemo-Opuscar), gestor global de fuentes offline, interfaz 100 % en 4 idiomas y control en vivo por IA mediante MCP.**

<p>
  <a href="../../README.md">English</a> ·
  <strong>Español</strong> ·
  <a href="./README.pt.md">Português</a> ·
  <a href="./README.fr.md">Français</a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./README.ru.md">Русский</a> ·
  <a href="./README.hi.md">हिन्दी</a>
</p>

<p>
  <img src="../assets/badge-version.svg" alt="v0.2.3" />
  <img src="../assets/badge-platforms.svg" alt="Windows · macOS · Linux" />
  <img src="../assets/badge-engine.svg" alt="WebGL2 · Rust Tauri v2" />
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="Comunidad de Discord" />
  </a>
</p>

<p>
  <a href="#descarga-e-inicio-rápido">Descargar</a> ·
  <a href="../es/getting-started.md">Documentación</a> ·
  <a href="../es/auto-publisher.md">Auto Publisher</a> ·
  <a href="../es/social-accounts-guide.md">Guía de cuentas sociales</a> ·
  <a href="../es/mcp-tutorial.md">Tutorial IA (MCP)</a> ·
  <a href="../es/troubleshooting.md">Ayuda y FAQ</a> ·
  <a href="https://discord.gg/ahJM3hyFWr">Discord</a>
</p>


<br />

<img src="../assets/screenshots/editor-workspace.png" alt="Storia Studio — Editor WebGL2 a 60 FPS sin distracciones con rigs 2D, subtítulos karaoke y timeline multipista" width="100%" />

<p><sub><em>Editor WebGL2 a pantalla completa (60 FPS) con rigs 2D articulados, subtítulos karaoke palabra por palabra, Inspector en vivo y formas de onda multipista.</em></sub></p>

</div>

---

## ¿Qué es Storia Studio?

**Storia Studio** es un editor de video no lineal (NLE) *local-first* y **suite de publicación social** diseñado para creadores de contenido narrativo, educativo, formato corto (Shorts/Reels/TikTok) y animación 2D o retro. Se ejecuta **100 % localmente** en Windows, macOS y Linux, mantiene tus proyectos y credenciales cifrados en tu equipo (`AES-256-GCM`), ofrece localización **100 % completa en Inglés, Español, Portugués y Francés** en Desktop, Web Studio, API y documentación, publica directamente en **7 redes sociales** (vía **Publer / Buffer / Metricool** u **OAuth 2.0 Nativo**) y permite que agentes de IA dirijan tu línea de tiempo y programen campañas en vivo a través del **Model Context Protocol (MCP)**.

## Vista previa de la interfaz

<table>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/home-dashboard.png" alt="Panel unificado de proyectos" width="100%" />
      <br /><sub><strong>Panel unificado de proyectos</strong> — Portadas WebGL2 automáticas, filtros <code>9:16</code> / <code>16:9</code> / <code>1:1</code> y barra lateral rápida.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/styles-customization.png" alt="Estilos de animación integrales" width="100%" />
      <br /><sub><strong>107 estilos de arte visual y dirección IA</strong> — Vista dedicada de <strong>Estilos</strong> en la página principal con <strong>9 estilos Insignia Storia</strong> (Storia Editorial 2D, Cartoon &amp; 3D World, Kurzgesagt, 3D Clay, Paper Cutout, Sci-Tech Lab, Editorial Cutaway, Cozy Storytelling, Historical Cartoon) + <strong>98 estilos de cine Lemo-Opuscar</strong>.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/tts-model-hub.png" alt="TTS (12 motores) y Model Hub (BETA)" width="100%" />
      <br /><sub><strong>TTS (12 motores) y Model Hub (BETA)</strong> — Diagnóstico GPU/VRAM en vivo, modelos de Hugging Face evaluados y runtimes Python en 1 clic.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-calendar.png" alt="Calendario y Smart Scheduler IA" width="100%" />
      <br /><sub><strong>Calendario y Smart Scheduler IA</strong> — Programación drag-and-drop en 7 redes sociales con horarios óptimos recomendados por IA.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-analytics.png" alt="Panel de analíticas" width="100%" />
      <br /><sub><strong>Panel de analíticas</strong> — Vistas, tiempo de reproducción, retención, CTR, engagement y exportación CSV/JSON.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/export-modal.png" alt="Exportación FFmpeg 1:1 con GPU" width="100%" />
      <br /><sub><strong>Exportación FFmpeg 1:1 con GPU</strong> — Render paralelo <code>NVENC</code> / <code>VideoToolbox</code> / <code>VAAPI</code>, motion blur y masterización <code>-16 LUFS</code>.</sub>
    </td>
  </tr>
</table>

## Lo más destacado

| Capacidad | Qué incluye |
|---|---|
| **Motor WebGL2 a 60 FPS y espacio de trabajo minimalista** | Editor a pantalla completa sin distracciones, Portadas WebGL2 automáticas de proyectos, vista previa determinista en `9:16`, `16:9`, `1:1` y **4K**, línea de tiempo multipista con imán y ondas Web Audio, B-roll MP4/WebM + Chroma Key, editor de curvas, Beat Grid, editor SVG en vivo y deshacer/rehacer atómico. |
| **Auto Publisher, Calendario, Campañas y Analíticas** | Publica proyectos terminados directamente en **YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn y Pinterest** mediante **Publer API** (subida directa de MP4 hasta 200 MB, sin túnel), **Buffer GraphQL**, **Metricool** u **OAuth 2.0 Nativo Directo**. Incluye plantillas de exportación FFmpeg, metadatos IA (5 tonos × 6 idiomas), Calendario con arrastrar y soltar, Smart Scheduler con IA, Campañas de varios días, cola SQLite WAL y panel de Analíticas. |
| **107 estilos de arte visual y dirección IA** | Sección dedicada de **Estilos** en el panel principal con **9 estilos Insignia Storia** con portadas SVG a medida y guías `SKILL.md` profundas (**Storia Editorial 2D**, **Cozy Storytelling**, **Historical Cartoon**, **3D Clay & Toon Studio**, **Kurzgesagt**, **Paper Cutout**, **Sci-Tech Lab**, **Editorial Cutaway** y **Cartoon & 3D World** adaptado de `mromidev/claude-animated-shorts`), más **98 estilos de cine Lemo-Opuscar** en 15 categorías (`lemomo-ai/lemo-opuscar`, guías `STYLE.md` bajo CC BY-NC 4.0 y portadas CC BY 4.0). |
| **Personajes 2D articulados (elenco opcional)** | Cinemática inversa (IK) en piernas y brazos, rigs dedicados por estilo (`cozy_minimal`, `historical_cartoon`, `cartoon_bean_2d` con cabeza tipo frijol y tinta ciruela variable), 24 vestuarios por rol, +26 peinados, poses, expresiones, parpadeo/respiración automática y elenco estrictamente opcional (`cast: []`). |
| **Gestor global de fuentes offline** | Nueva sección **Ajustes › Fuentes** para arrastrar y subir archivos locales multi-peso (`.ttf`, `.otf`, `.woff2`, `.woff`) o buscar, previsualizar en vivo y descargar **2,290+ fuentes gratuitas** sin API key desde **Google Fonts**, **Fontshare** (*Satoshi*, *Clash Display*, etc.) y **Fontsource Open Source**, guardadas localmente en `<modelsDir>/fonts/` con validación de *magic bytes*, allowlist HTTPS anti-SSRF, selectores reactivos (`VisualFontPicker`, Brand Kits) y paridad 1:1 offline al exportar con FFmpeg. |
| **Subtítulos, Whisper y TTS (12 proveedores)** | 39 presets de subtítulos estilo CapCut/Reels con resaltado karaoke palabra por palabra, transcripción offline con **Whisper**, recorte automático de silencios (*Auto Jump-Cut*), **12 motores TTS** (**Windows SAPI**, **macOS Say**, **Edge-TTS Neural $0**, **Hugging Face TTS Hub [BETA]**, **Google Gemini TTS**, **Google Cloud Chirp 3 HD**, **Piper ONNX**, **Kokoro-82M**, **ElevenLabs**, **VoiceStudio**, **OpenAI**, **API HTTP personalizada**) y descarga local de modelos evaluados para tu hardware. |
| **Exportación 1:1 con FFmpeg** | Exportación paralela por GPU (`NVENC`, **macOS VideoToolbox**, Linux `VAAPI`/`QSV`) o CPU (`libx264`), *motion blur* sub-fotograma, generador de miniaturas/portadas y masterización de sonoridad en 2 pasadas a **`-16 LUFS`** EBU R128. |
| **Librerías libres y Audio propio** | Millones de SVG, íconos, música y SFX con licencia CC0/CC-BY sin API Key (**Openverse**, **Iconify**, **Wikimedia Commons**, **Internet Archive**, **OpenMoji**) con `credits.txt` automático, además de importador de audio/SFX/música personal y Packs de comunidad. |
| **IA en vivo (90 herramientas MCP) y Zero-Trust** | Control bidireccional `stdio` y Streamable HTTP `/mcp` (incluidas **9 herramientas MCP de Auto Publisher** y **herramientas de inspección del Hub TTS de Hugging Face**) con **OAuth 2.1 + PKCE + CIMD** (Claude Code, Claude, ChatGPT, Codex, OpenCode, Antigravity, Gemini), diagnóstico `502` de Cloudflare Persistent Tunnel, Brand Kits, paquetes `.storia`, bóveda cifrada `AES-256-GCM` y app de escritorio nativa en **Rust (Tauri v2)**. |

## Descarga e inicio rápido

### Aplicación de escritorio (Windows · macOS · Linux)

Descarga el instalador nativo para tu sistema operativo desde la pestaña **Releases** de este repositorio:

- **Estable (`v*`):** recomendado para producción diaria (`.exe`, `.msi`, `.dmg`, `.AppImage`, `.deb`, `.rpm`).
- **Nightly (`nightly`):** compilación automática en cada commit de `master`. Cambia entre **Estable** y **Nightly** en cualquier momento desde **Ajustes › Actualizaciones** para obtener actualizaciones internas verificadas con SHA-256 y reinicio automático en 1 clic.

En el primer inicio, un **asistente inicial (Onboarding)** guiado de 6 pasos configura tu idioma, carpetas, librerías gratuitas, modelos de voz y preferencias de red.

### Desde código fuente

```bash
pnpm install
pnpm build
pnpm dev
```

## Documentación y ayuda al usuario

Las guías completas, tutoriales paso a paso y soluciones de problemas en español viven en [`docs/es/`](../es/getting-started.md) (disponibles en **English**, **Español**, **Português** y **Français** en GitHub Pages):

- **[Primeros pasos e instalación](../es/getting-started.md)** — Requisitos previos, instaladores de escritorio, asistente inicial (Onboarding) y comandos de desarrollo.
- **[Guía rápida del editor](../es/editor-guide.md)** — Espacio de trabajo minimalista, galería de Estilos, gestor global de fuentes offline, títulos centrados en espacio de pantalla, importación de audio/SFX/música, Brand Kits, atajos y exportación MP4.
- **[Suite TTS y Hub de Modelos (BETA)](../es/tts-and-model-hub.md)** — 12 proveedores TTS (Edge-TTS, Hugging Face TTS Hub, Gemini TTS, Google Cloud Chirp 3 HD, Piper, Kokoro, ElevenLabs, OpenAI), puntuación de compatibilidad GPU/VRAM y gestión de runtimes Python en 1 clic.
- **[Auto Publisher, Calendario, Campañas y Analíticas](../es/auto-publisher.md)** — Flujo completo de publicación social automatizada, plantillas de exportación, metadatos IA, Calendario de contenido, Campañas, Analíticas y 9 herramientas MCP.
- **[Guía para conectar cuentas sociales](../es/social-accounts-guide.md)** — Tutoriales paso a paso para **Publer**, **Buffer**, **Metricool** y **OAuth 2.0 Nativo Directo** (YouTube, TikTok, Instagram, Facebook, X, LinkedIn, Pinterest).
- **[Centro de ayuda, FAQ y solución de problemas](../es/troubleshooting.md)** — Soluciona errores de Service URL `502 Bad Gateway` en Cloudflare, problemas de URL de ngrok, errores OAuth `access_denied` / `redirect_uri_mismatch`, fallos de FFmpeg/GPU, autenticación MCP y respaldos de `.vault.key`.
- **[Tutorial paso a paso de video con IA (MCP)](../es/mcp-tutorial.md)** — Conecta Gemini, ChatGPT, Claude Code, Codex, OpenCode o Antigravity (en local o mediante túnel) con un prompt maestro listo para usar y demo en vivo.
- **[Arquitectura y motor creativo](../es/architecture.md)** — Estructura del monorepo, 107 estilos de arte visual (9 Insignia + 98 Lemo-Opuscar), API del gestor de fuentes, rigs de personajes, motor SQLite de Auto Publisher y pipeline FFmpeg.
- **[Referencia técnica MCP y acceso remoto](../es/mcp-and-remote.md)** — RFC 9728, OAuth 2.1 + PKCE, CIMD, Cloudflare Persistent Tunnels frente a ngrok y modelo Zero-Trust.
- **[Releases, canales y actualizaciones automáticas](../es/releases-and-updates.md)** — Canales Estable/Nightly, actualizador interno con SHA-256 y compilaciones locales de escritorio en Rust.
- **[Política de seguridad](../../SECURITY.md)** — Bóveda cifrada `AES-256-GCM`, aislamiento de administración local, alojamiento temporal de medios y reporte de vulnerabilidades.

## Comunidad y contribuciones

Únete a nuestra comunidad oficial de **Discord** para conocer novedades, versiones Estable/Nightly, compartir comentarios y descubrir futuras integraciones en Storia Studio:

<p>
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="Unirse al Discord de Storia Studio" />
  </a>
</p>

¿Quieres aportar correcciones de errores o mejoras? Lee primero [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Licencia

Copyright © 2026 Mairon Mayorga. Todos los derechos reservados.  
El fork está permitido exclusivamente para contribuir mejoras y correcciones de errores al repositorio principal. Consulta [LICENSE.md](../../LICENSE.md) para ver los términos completos de la licencia.
