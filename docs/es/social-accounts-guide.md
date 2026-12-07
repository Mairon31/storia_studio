# Guía para conectar cuentas sociales (Publer, Buffer, Metricool y OAuth 2.0 Nativo)

Storia Studio admite **dos formas reales y listas para producción** de conectar tus cuentas sociales y publicar videos en **YouTube Shorts**, **TikTok**, **Instagram Reels**, **Facebook Reels**, **X (Twitter) Video**, **LinkedIn Video** y **Pinterest Video**:

1. **Puentes multiplataforma (Publer, Buffer o Metricool)** — conecta **las 7 redes sociales en menos de 2 minutos** usando **1 sola API Key**, sin necesidad de aprobar aplicaciones de desarrollador.
2. **OAuth 2.0 Nativo Directo** — conéctate directamente a la API oficial de cada plataforma (Google/YouTube, TikTok, Meta/Instagram/Facebook, X, LinkedIn, Pinterest) **sin intermediarios de terceros**.

Incluso puedes **combinar ambos métodos** (por ejemplo, publicar YouTube Shorts de forma nativa mediante Google OAuth mientras publicas TikTok, Instagram Reels y X a través de Publer).

---

## 1. ¿Qué método de conexión conviene elegir?

| Método | Tiempo de configuración | ¿Requiere revisión de app? | ¿Subida directa de MP4? | ¿Requiere Cloudflare Tunnel? | Ideal para |
|---|---|---|---|---|---|
| **Publer API** ⭐ *Recomendado* | **~2 minutos** | **No** | **Sí** (binario directo hasta 200 MB) | **No** | Publicación multiplataforma *local-first* más rápida y sin configurar túneles |
| **Buffer GraphQL API** | **~3 minutos** | **No** | URL temporal | **Sí** | Creadores y equipos que ya gestionan sus colas en Buffer |
| **Metricool API** | **~3 minutos** | **No** | URL temporal | **Sí** | Agencias y creadores multimarca que utilizan las analíticas de Metricool |
| **OAuth 2.0 Nativo Directo** | **15–45 min / red** | Varía según la red *(TikTok y Meta exigen revisión para apps públicas)* | Sí *(excepto Instagram Reels)* | Solo para **Instagram Reels** | Máximo control directo, miniaturas personalizadas, analíticas nativas y cero tarifas de terceros |

::: warning Se requiere equipo local por seguridad
Debido a que Storia Studio sigue el principio de **Aislamiento de administración local Zero-Trust**, guardar API keys, configurar aplicaciones OAuth, sincronizar canales de puentes y desconectar cuentas **debe realizarse directamente en tu equipo local** (`http://localhost:5173`, `http://127.0.0.1:4310` o la aplicación de escritorio). Las peticiones enviadas por túneles remotos hacia endpoints de credenciales se rechazan estrictamente (`401` / `403`).
:::

---

## 2. Opción A — Puentes multiplataforma (1 API Key → Las 7 redes)

![Centro de cuentas sociales con Publer, Buffer, Metricool y OAuth 2.0](../assets/screenshots/social-accounts.png)
*El **Centro de Cuentas Sociales** reúne los puentes **Publer · Buffer · Metricool**, la pestaña **OAuth 2.0 Nativo Directo**, bóveda `AES-256-GCM` activa, cuotas diarias y canales conectados *(cuentas sandbox de ejemplo)*.*

Abre **Cuentas** en la barra lateral izquierda de Storia Studio y selecciona la pestaña **Publer · Buffer · Metricool**.

---

### A1. Publer API (Recomendado — Sin túnel)

**Por qué Publer es la opción más sencilla para Storia Studio:** la API REST oficial v1 de Publer acepta **subidas binarias multipart directas de archivos MP4 de hasta 200 MB** (`POST /api/v1/media`), de modo que tu equipo local envía los videos terminados directamente a Publer sin exponer ningún túnel público.

#### Configuración paso a paso
1. Inicia sesión en [Publer](https://app.publer.com) y conecta tus cuentas sociales dentro de Publer (YouTube, TikTok, Instagram, Facebook, X, LinkedIn, Pinterest).
2. Abre los **Ajustes de API de Publer**: [https://app.publer.com/settings#api](https://app.publer.com/settings#api) *(requiere un plan Publer Business / con API habilitada)*.
3. Genera una nueva **API Key** y cópiala.
4. *(Opcional)* Copia tu **Workspace ID** si administras varios espacios de trabajo en Publer. Si lo dejas en blanco, Storia Studio selecciona automáticamente tu espacio de trabajo principal mediante `GET /api/v1/workspaces`.
5. En Storia Studio, ve a **Cuentas → Publer · Buffer · Metricool → Publer API**:
   - Pega tu **API Key**.
   - *(Opcional)* Pega tu **Workspace ID**.
   - Haz clic en **Guardar y sincronizar canales**.
6. Storia Studio cifra la clave con **AES-256-GCM**, se conecta a `https://app.publer.com/api/v1`, importa automáticamente todos los canales sociales compatibles y los muestra en tu lista de **Cuentas conectadas** con la insignia `Publer`.

#### Cómo funciona la publicación con Publer
- Cuando publicas o programas un video en una cuenta sincronizada con Publer, Storia Studio sube el MP4 exportado directamente a `POST /api/v1/media`, envía la publicación a `POST /api/v1/posts/schedule/publish` (inmediata) o `POST /api/v1/posts/schedule` (programada) y consulta `GET /api/v1/job_status/{job_id}` hasta que Publer confirma la entrega.

---

### A2. Buffer GraphQL API

Storia Studio se integra con la **GraphQL API oficial de Buffer** (`https://api.buffer.com`).

#### Requisitos previos
- Una cuenta de **Buffer** con tus canales sociales conectados.
- Un **túnel HTTPS público activo** en Storia Studio (**Ajustes → Remoto (Túnel) → Cloudflare Tunnel**), porque Buffer descarga los videos desde la URL temporal alojada por Storia Studio (`/api/publisher/media-stage/:token.mp4`).

#### Configuración paso a paso
1. Abre las **Preferencias de API de Buffer**: [https://publish.buffer.com/preferences/api](https://publish.buffer.com/preferences/api).
2. Genera una nueva **Personal API Key** y cópiala.
3. En Storia Studio, abre **Cuentas → Publer · Buffer · Metricool → Buffer GraphQL API**:
   - Pega tu **API Key**.
   - *(Opcional)* Ingresa tu **Organization ID** si perteneces a varias organizaciones de Buffer (de lo contrario, Storia descubre automáticamente tu primera organización mediante `GetOrganizations`).
   - Haz clic en **Guardar y sincronizar canales**.
4. Storia Studio consulta `GetChannels` e importa todos los canales conectados de YouTube, TikTok, Instagram, Facebook, X, LinkedIn y Pinterest.
5. Antes de publicar videos en cuentas de Buffer, asegúrate de que **Cloudflare Tunnel** esté en ejecución en **Ajustes → Remoto (Túnel)** para que los servidores de Buffer puedan descargar el archivo MP4 temporal de forma segura.

---

### A3. Metricool API

Storia Studio se integra con la **REST API v2 de Metricool** (`https://app.metricool.com/api`), ideal para agencias multimarca y creadores que ya usan Metricool.

#### Requisitos previos
- Un plan de **Metricool** con acceso a API habilitado *(Advanced / Custom)*.
- Un **Cloudflare Tunnel activo** en Storia Studio (**Ajustes → Remoto (Túnel)**) para que Metricool pueda ingerir en su CDN tu URL temporal del MP4.

#### Configuración paso a paso
1. Abre los **Ajustes de API de Metricool**: [https://app.metricool.com/evolution/settings/api](https://app.metricool.com/evolution/settings/api).
2. Copia tu **User Token** (`X-Mc-Auth`).
3. *(Opcional)* Anota tu **User ID** y **Blog ID** (ID de marca) de la URL de Metricool (`?userId=...&blogId=...`). Si los dejas vacíos, Storia Studio descubre automáticamente todas tus marcas de Metricool y redes sociales vinculadas mediante `GET /admin/simpleProfiles`.
4. En Storia Studio, abre **Cuentas → Publer · Buffer · Metricool → Metricool API**:
   - Pega tu **API Token** (y opcionalmente `User ID` / `Blog ID`).
   - Haz clic en **Guardar y sincronizar canales**.
5. Al publicar, Storia Studio normaliza la URL temporal del MP4 a través de la CDN de Metricool (`GET /actions/normalize/image/url`) y programa o publica al instante mediante `POST /v2/scheduler/posts` con los payloads específicos de cada red (`instagramData`, `youtubeData`, `tiktokData`, `facebookData`).

---

## 3. Opción B — OAuth 2.0 Nativo Directo (Paso a paso por plataforma)

Si deseas una **publicación 100 % directa** sin middleware de terceros, cambia a la pestaña **OAuth 2.0 Nativo Directo** dentro de **Cuentas**.

### Importante: Redirect URI exacta

Todos los portales de desarrolladores OAuth 2.0 solicitan una **Authorized Redirect URI**. Haz clic en **Copiar Redirect URI** dentro de la pestaña **Cuentas → OAuth 2.0 Nativo Directo** de Storia Studio para copiar el valor exacto correspondiente a tu entorno:

| Cómo abres Storia Studio | Redirect URI exacta que debes registrar |
|---|---|
| **App de escritorio / Servidor local (por defecto)** | `http://127.0.0.1:4310/api/publisher/oauth/callback` *(o `http://localhost:4310/api/publisher/oauth/callback`)* |
| **Modo desarrollo (`pnpm dev`)** | `http://localhost:5173/api/publisher/oauth/callback` |
| **Cloudflare Tunnel persistente** *(requerido por portales solo HTTPS como TikTok/Meta si no aceptan localhost)* | `https://<tu-dominio>/api/publisher/oauth/callback` *(p. ej., `https://sta.miraku.app/api/publisher/oauth/callback`)* |

::: tip Registra varias Redirect URIs
La mayoría de los portales de desarrolladores (Google, Meta, X, LinkedIn, Pinterest) permiten registrar **más de una** Redirect URI. Agregar tanto tu URL local (`http://localhost:5173/api/publisher/oauth/callback` / `http://127.0.0.1:4310/api/publisher/oauth/callback`) **como** tu dominio persistente de Cloudflare evita errores `redirect_uri_mismatch`.
:::

---

### B1. YouTube Shorts (Google Cloud Console)

**Capacidades:** descubrimiento multicanal, subida directa reanudable de MP4 (sin necesidad de túnel), optimización automática con `#Shorts`, subida de miniaturas personalizadas (`thumbnails/set`), programación nativa y YouTube Analytics en vivo.

1. Ve a [Google Cloud Console](https://console.cloud.google.com/) y crea (o selecciona) un proyecto (por ejemplo, `Storia Studio Publisher`).
2. Abre **APIs & Services → Library** y habilita **ambas** APIs:
   - **YouTube Data API v3**
   - **YouTube Analytics API**
3. Abre **Google Auth Platform → Audience / OAuth Consent Screen**:
   - Elige **External** (o *Internal* para Google Workspace).
   - Completa el nombre de la app (`Storia Studio`) y tu correo de soporte.
   - En **Test users**, haz clic en **Add Users** y agrega **cada dirección de Gmail** propietaria de los canales de YouTube que deseas conectar.

   ::: warning ¡No omitas los usuarios de prueba (Test users)!
   Mientras tu aplicación de Google esté en modo *Testing*, solo las cuentas de Gmail listadas en **Test users** podrán autorizar. Si no te agregas, Google devolverá `Error 403: access_denied`.
   :::

4. Abre **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Tipo de aplicación (*Application type*): **Web application**.
   - **Authorized redirect URIs**: pega la Redirect URI copiada de Storia Studio.
   - Haz clic en **Create** y copia el **Client ID** y el **Client Secret**.
5. En Storia Studio → **Cuentas → OAuth 2.0 Nativo Directo**:
   - Selecciona **YouTube Shorts**.
   - Pega **Client ID** y **Client Secret** → haz clic en **Guardar App OAuth**.
   - Haz clic en **Conectar con OAuth**.
6. Aprueba los permisos (*scopes*) solicitados en la ventana emergente de Google:
   - `youtube.upload`
   - `youtube.readonly`
   - `yt-analytics.readonly`
7. La ventana emergente se cierra automáticamente y Storia Studio importa **todos los canales de YouTube** administrados por esa cuenta de Google.

::: info Consejo sobre cuotas de YouTube
Los proyectos nuevos de Google Cloud reciben **10,000 unidades de API al día** por defecto. Cada subida de video consume `1,600` unidades (**~6 subidas/día**). Storia Studio establece por defecto el límite diario de YouTube en `6` publicaciones/día para proteger tu cuota. Puedes solicitar un aumento gratuito de cuota en Google Cloud si publicas con mayor frecuencia.
:::

---

### B2. TikTok (TikTok for Developers)

**Capacidades:** subida binaria directa con **envío automático por múltiples bloques** (bloques de 10 MB para videos > 64 MB), videos de hasta 10 minutos, sin necesidad de túnel público.

1. Ve a [TikTok for Developers](https://developers.tiktok.com/) y crea una aplicación.
2. Agrega estos productos a tu app:
   - **Login Kit**
   - **Content Posting API** *(habilita Direct Post)*
3. Configura los ajustes de la plataforma **Web**:
   - Agrega tu **Redirect URI** (nota: TikTok suele preferir una Redirect URI con `https://`; usa la URL de tu Cloudflare Tunnel persistente como `https://sta.miraku.app/api/publisher/oauth/callback` si rechaza `http://localhost`).
4. Habilita estos permisos (*scopes*):
   - `user.info.basic`
   - `video.publish`
   - `video.upload`
   - `video.list`
5. Copia tu **Client Key** (pégala en *Client ID*) y tu **Client Secret**.
6. En Storia Studio → **Cuentas → OAuth 2.0 Nativo Directo → TikTok**:
   - Guarda **Client Key** + **Client Secret** y haz clic en **Conectar con OAuth**.

::: warning Sandbox de TikTok frente a publicación pública
Hasta que TikTok apruebe la auditoría de tu **Content Posting API**, las aplicaciones sin auditar solo pueden publicar con visibilidad **Privada (`SELF_ONLY`)** en cuentas de prueba. Para publicar de forma pública de inmediato sin esperar la revisión de TikTok, usa **Publer API** (Opción A1).
:::

---

### B3. Instagram Reels y Facebook Reels (Meta for Developers)

**Capacidades:** intercambio automático de **tokens de larga duración de 60 días** (`fb_exchange_token`), descubrimiento automático de **múltiples Páginas de Facebook** (con Page Access Tokens dedicados) y de todas las **cuentas de Instagram Business/Creator vinculadas**.

#### Requisito previo: vincular Instagram a una Página de Facebook
Antes de conectar Instagram Reels de forma nativa, Meta exige:
1. Tu cuenta de Instagram debe ser una **cuenta Profesional** (**Empresa** o **Creador**; cámbiala desde la app móvil de Instagram en *Configuración → Tipo de cuenta y herramientas*).
2. Tu cuenta de Instagram debe estar **vinculada a una Página de Facebook** donde tu perfil de Facebook tenga control total (*Página de Facebook → Configuración → Cuentas vinculadas → Instagram*).

#### Configuración paso a paso de la app en Meta
1. Ve a [Meta for Developers](https://developers.facebook.com/apps/) → **Crear app** (*Create App*).
2. Elige **Otro → Negocios** (*Other → Business*, o selecciona gestionar contenido en Instagram/Facebook).
3. Agrega los productos **Facebook Login for Business** e **Instagram Graph API**.
4. En **Facebook Login for Business → Settings**:
   - Agrega tu Redirect URI en **Valid OAuth Redirect URIs** (Meta requiere `https://` para dominios que no sean localhost; `http://localhost:5173/api/publisher/oauth/callback` funciona en modo desarrollo, o usa tu URL HTTPS persistente de Cloudflare).
5. En **App Settings → Basic**, copia tu **App ID** (pégalo en *Client ID*) y tu **App Secret** (pégalo en *Client Secret*).
6. Permisos solicitados durante el inicio de sesión:
   - **Instagram Reels:** `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`
   - **Facebook Reels:** `pages_manage_posts`, `pages_read_engagement`, `pages_show_list`
7. En Storia Studio → **Cuentas → OAuth 2.0 Nativo Directo**:
   - Selecciona **Instagram Reels** (o **Facebook Reels**).
   - Pega **App ID** y **App Secret** → **Guardar App OAuth** → **Conectar con OAuth**.
   - En la ventana emergente de Meta, **marca todas las Páginas de Facebook y cuentas de Instagram** que quieres que Storia Studio administre.
8. Storia Studio intercambia el token de corta duración por un **token de 60 días** y crea automáticamente una entrada de cuenta conectada por cada Página / cuenta de Instagram Business descubierta.

::: warning Instagram Reels requiere Cloudflare Tunnel
La Instagram Graph API de Meta (`POST /{ig-user-id}/media`) descarga el archivo MP4 del Reel desde una URL HTTPS en lugar de aceptar subidas binarias directas. Antes de publicar un Instagram Reel de forma nativa, inicia **Cloudflare Tunnel** en **Ajustes → Remoto (Túnel)**. Storia Studio genera automáticamente una URL firmada con vencimiento (`/api/publisher/media-stage/:token.mp4`) compatible con `HEAD` y `Range 206` para el rastreador de Meta. *(Facebook Reels sube el archivo directamente sin necesitar túnel.)*
:::

---

### B4. X (Twitter) Video

1. Abre el [X Developer Portal](https://developer.x.com/en/portal/dashboard) y selecciona tu Proyecto y App.
2. En **User authentication settings → Set up**:
   - Permisos de la app (*App permissions*): **Read and write**.
   - Tipo de app (*Type of App*): **Web App, Automated App or Bot (Confidential client)**.
   - **Callback URI / Redirect URL**: pega la Redirect URI copiada de Storia Studio.
   - **Website URL**: tu sitio web o la URL de tu túnel persistente.
3. Copia tu **OAuth 2.0 Client ID** y tu **Client Secret**.
4. Permisos solicitados automáticamente por Storia: `tweet.read`, `tweet.write`, `users.read`, `offline.access`.
5. Guárdalos en **Cuentas → OAuth 2.0 Nativo Directo → X Video** y haz clic en **Conectar con OAuth**.

---

### B5. LinkedIn Video

1. Ve a [LinkedIn Developers](https://www.linkedin.com/developers/apps) → **Create app**.
2. En la pestaña **Products**, solicita acceso a:
   - **Share on LinkedIn**
   - **Sign In with LinkedIn using OpenID Connect**
3. En la pestaña **Auth**:
   - Agrega tu Redirect URI en **Authorized redirect URLs for your app**.
   - Copia tu **Client ID** y tu **Primary Client Secret**.
4. Permisos requeridos (*scopes*): `w_member_social`, `r_liteprofile`, `r_organization_social`.
5. Guárdalos en **Cuentas → OAuth 2.0 Nativo Directo → LinkedIn Video** y haz clic en **Conectar con OAuth**.

---

### B6. Pinterest Video

1. Abre [Pinterest Developers](https://developers.pinterest.com/apps/) → **Connect app**.
2. En **Redirect URIs**, agrega la Redirect URI copiada de Storia Studio.
3. Copia tu **App ID** (pégalo en *Client ID*) y tu **App secret key** (pégala en *Client Secret*).
4. Permisos requeridos (*scopes*): `boards:read`, `pins:read`, `pins:write`, `user_accounts:read`.
5. Guárdalos en **Cuentas → OAuth 2.0 Nativo Directo → Pinterest Video** y haz clic en **Conectar con OAuth**.

---

## 4. Variables de entorno para usuarios avanzados (Opcional)

En lugar de ingresar los Client ID y Client Secret de OAuth desde la interfaz, puedes suministrarlos mediante variables de entorno al iniciar Storia Studio:

| Plataforma | Variable de Client ID | Variable de Client Secret |
|---|---|---|
| **YouTube Shorts** | `STORIA_YOUTUBE_CLIENT_ID` | `STORIA_YOUTUBE_CLIENT_SECRET` |
| **TikTok** | `STORIA_TIKTOK_CLIENT_ID` | `STORIA_TIKTOK_CLIENT_SECRET` |
| **Instagram y Facebook Reels** | `STORIA_META_CLIENT_ID` | `STORIA_META_CLIENT_SECRET` |
| **X (Twitter) Video** | `STORIA_X_CLIENT_ID` | `STORIA_X_CLIENT_SECRET` |
| **LinkedIn Video** | `STORIA_LINKEDIN_CLIENT_ID` | `STORIA_LINKEDIN_CLIENT_SECRET` |
| **Pinterest Video** | `STORIA_PINTEREST_CLIENT_ID` | `STORIA_PINTEREST_CLIENT_SECRET` |

---

## 5. Token manual y modo de pruebas Sandbox

En la parte inferior de **Cuentas → OAuth 2.0 Nativo Directo**, encontrarás una sección desplegable discreta llamada **Token de acceso manual / Sandbox local**:

- **Modo Sandbox:** crea una cuenta local simulada para que puedas probar Plantillas de exportación, Metadatos IA, el Calendario de contenido, las Campañas automatizadas y los prompts MCP **sin publicar nada públicamente** ante seguidores reales.
- **Token de acceso manual:** permite a usuarios avanzados pegar un token de acceso pregenerado (por ejemplo, desde Meta Graph API Explorer) directamente dentro de la bóveda cifrada `AES-256-GCM`.

---

## 6. Gestión del estado de cuentas, renovación de tokens y cifrado

- **Cifrado AES-256-GCM:** cada API key, OAuth Client Secret, Access Token y Refresh Token se cifra antes de escribirse en `publisher.db` mediante tu clave local de 256 bits (`~/.storia-studio/.vault.key`). Los secretos en texto plano nunca aparecen en disco, en los logs ni en respuestas REST.
- **Renovación automática de tokens:** antes de cada subida, Storia Studio verifica las fechas de expiración y renueva automáticamente los tokens OAuth2 con un bloqueo de concurrencia para que las tareas paralelas nunca se invaliden entre sí.
- **Indicadores de estado:**
  - `Conectado` — saludable y listo para publicar.
  - `Por expirar` — el token caduca en menos de 48 horas; haz clic en **Validar / Renovar** o vuelve a conectar.
  - `Expirado` / `Error` — revisa la descripción emergente del error y luego haz clic en **Validar / Renovar** o vuelve a autorizar.
- **Desconexión segura:** al eliminar un puente puedes elegir si también deseas eliminar sus canales sincronizados, y al desconectar cualquier cuenta sus credenciales cifradas se borran de inmediato.

---

[← Guía de Auto Publisher](./auto-publisher.md) · [Siguiente: Centro de ayuda y solución de problemas →](./troubleshooting.md)
