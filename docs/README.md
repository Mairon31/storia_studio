# Documentación de Storia Studio

Bienvenido a la documentación técnica y de usuario de **Storia Studio**, el editor de video 2D y retro *local-first* con vista previa determinista WebGL2, 23 estilos de animación, exportación 1:1 con FFmpeg y control en vivo por IA mediante **Model Context Protocol (MCP)**.

## Guías disponibles

| Guía | Contenido |
|---|---|
| **[Primeros pasos e instalación](./getting-started.md)** | Requisitos por SO, instalación Desktop (Windows, macOS y Linux), Asistente de Primer Inicio (*Onboarding*), primer video en 3 minutos y solución de problemas. |
| **[Guía rápida del editor](./editor-guide.md)** | Paneles del estudio, importación de audios/SFX/música del usuario, atajos de teclado y exportación 1:1 a MP4 (`-16 LUFS`). |
| **[Tutorial paso a paso con IA (MCP)](./mcp-tutorial.md)** | Cómo conectar Storia Studio (con túnel o sin túnel) a Gemini, ChatGPT, Claude Code, Claude, Codex, OpenCode o Antigravity, prompt maestro con guion y video de prueba real. |
| **[Arquitectura y motor creativo](./architecture.md)** | Estructura del monorepo, motor WebGL2 PixiJS v8, los 23 estilos de animación, rigs articulados, subtítulos y exportación FFmpeg. |
| **[Referencia técnica MCP y túneles](./mcp-and-remote.md)** | Endpoints RFC 9728 / OAuth 2.1 / CIMD, Cloudflare Tunnel vs ngrok, enlace móvil seguro y protecciones Zero-Trust. |
| **[Releases, canales y actualizaciones](./releases-and-updates.md)** | Paquetes **Estable** vs **Nightly**, actualizador interno con verificación SHA-256 y compilación Desktop en Rust (Tauri v2). |
| **[Política de seguridad](./security.md)** | Bóveda cifrada `AES-256-GCM`, aislamiento de administración local, protección anti-SSRF y reporte responsable. |
| **[Guía para contribuir](../CONTRIBUTING.md)** | Cómo hacer fork para aportar fixes y mejoras bajo la excepción de contribución de `LICENSE.md`. |

## Comunidad y soporte

- **Discord oficial:** [discord.gg/ahJM3hyFWr](https://discord.gg/ahJM3hyFWr)
- **Volver a la presentación:** [README principal](../README.md)
