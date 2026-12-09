# Política de seguridad

## Arquitectura y protecciones integradas

![Bóveda cifrada AES-256-GCM para API keys](../assets/screenshots/settings-apis-vault.png)
*Las API keys y tokens se cifran en disco con `AES-256-GCM` y solo pueden editarse desde loopback local (`127.0.0.1`).*

![Aislamiento de red local y token Bearer MCP](../assets/screenshots/settings-network.png)
*Controles de escucha local/LAN, OAuth 2.1 + PKCE y rotación segura del token Bearer en **Ajustes › Red local (LAN)**.*

Storia Studio está diseñado como una aplicación **local-first** con endurecimiento **Zero-Trust** para red local (LAN), túneles remotos (`Cloudflare` / `ngrok`), **cuentas sociales de Auto Publisher** e integraciones con el **Model Context Protocol (MCP)**:

- **Bóveda cifrada de secretos (`AES-256-GCM`):** las claves de API de TTS (**tokens de Hugging Face**, **Google Gemini**, **Google Cloud TTS**, ElevenLabs, OpenAI, VoiceStudio, API HTTP personalizada), las **API keys de librerías multimedia (Pexels / Pixabay / Wallhaven)**, los tokens de túnel, los códigos de acceso remoto, las **API keys de Publer / Buffer / Metricool** y los **Client Secrets, Access Tokens y Refresh Tokens de OAuth 2.0 social** se cifran en disco con una clave maestra local de 256 bits almacenada fuera del repositorio (`~/.storia-studio/.vault.key`, permisos `0600`). Los secretos nunca se almacenan en texto plano dentro de `publisher.db` ni en archivos JSON de configuración, nunca se devuelven en texto plano por REST y se eliminan automáticamente de los mensajes de error y registros.
- **Aislamiento estricto de administración local:** la gestión de credenciales, las **descargas y verificación de token del Hub de Hugging Face (`/api/tts/hf/*`) y gestión de runtimes Python (`/api/tts/runtime/*`)**, las **API keys de librerías multimedia (`/api/libraries/credentials`)**, la **configuración/sincronización de puentes sociales (`/api/publisher/bridges/*`)**, las **modificaciones de apps/cuentas OAuth sociales (`/api/publisher/accounts/*`)**, los controles de túnel, la revocación de OAuth, la configuración de librerías, el onboarding, la persistencia de idioma y las acciones del actualizador exigen estrictamente una petición loopback directa (`127.0.0.1` / `localhost`) sin cabeceras de proxy ni de MCP (`401` / `403 Forbidden` en cualquier otro caso).
- **Alojamiento temporal firmado de medios (Media Staging):** al publicar mediante APIs que descargan el video desde una URL HTTPS (Instagram Reels nativo, Buffer, Metricool), Storia Studio genera un token aleatorio efímero de propósito único (`/api/publisher/media-stage/:token.mp4`) limitado exclusivamente a ese archivo exportado específico (`Cache-Control: no-store`, `Accept-Ranges: bytes`). Los tokens expiran automáticamente una vez finalizada la subida.
- **Puerta Zero-Trust para túneles remotos:** el tráfico que llega a través de túneles públicos o proxies inversos debe presentar un token válido **OAuth 2.1 + PKCE (`S256`)**, un Bearer Token MCP o una cookie de sesión móvil firmada **`HttpOnly; SameSite=Lax; Secure`** emitida mediante `/auth/remote?code=...`. Rotar el enlace móvil revoca de inmediato todas las sesiones móviles activas.
- **Restricción del sistema de archivos en MCP remoto:** sobre Streamable HTTP (`/mcp`), las herramientas de lectura/escritura arbitraria en el sistema de archivos del host (`import_local_asset`, `replace_project_asset(local_file)`, `capture_frame(saveToPath)`) permanecen deshabilitadas. Incluso en modo `stdio` local, las rutas sensibles de credenciales (`.vault.key`, `.ssh`, `.aws`, `.gnupg`, `.env`, etc.) están bloqueadas.
- **Protección Anti-SSRF:** las previsualizaciones de librerías remotas, importaciones y consultas CIMD exigen URLs solo HTTPS, bloquean destinos DNS de loopback/RFC1918/link-local/metadatos cloud y revalidan cada salto de redirección. Además, las descargas desde librerías de fuentes gratuitas (`/api/fonts/library/*`) restringen el tráfico a una allowlist explícita de hosts HTTPS confiables (`api.fontsource.org`, `cdn.jsdelivr.net`, `fonts.googleapis.com`, `fonts.gstatic.com`, `api.fontshare.com`, `cdn.fontshare.com`) con verificación manual en cada redirección.
- **Protección Anti-XSS y endurecimiento de subidas:** los archivos SVG subidos se sanitizan (`<script>`, `<foreignObject>`, `on*`, `javascript:`), se sirven con `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox`; las fuentes subidas y descargadas (`.ttf`, `.otf`, `.woff2`, `.woff`, máx. `15 MB`) pasan validación estricta de **magic bytes**, sanitización de nombres (sin *path traversal*) y `X-Content-Type-Options: nosniff`; se rechazan subidas ejecutables o HTML.
- **Integridad de actualizaciones (SHA-256):** cada paquete de runtime o instalador descargado se verifica criptográficamente contra su suma de comprobación **SHA-256** publicada antes de extraerse o ejecutarse.

## Reportar una vulnerabilidad

Si descubres una vulnerabilidad de seguridad, por favor **no** abras un issue público en GitHub con detalles de explotación. Contacta en privado al mantenedor del repositorio mediante GitHub Security Advisories incluyendo:

1. Endpoint, herramienta MCP o ruta de archivo afectada.
2. Pasos mínimos de reproducción o prueba de concepto.
3. Impacto estimado y mitigación sugerida (si la conoces).
