# Auto Publisher, Calendario de contenido, Campañas y Analíticas

**Storia Studio Auto Publisher** es una suite completa de publicación en redes sociales *local-first* integrada de forma nativa en Storia Studio. Conecta tus proyectos de animación terminados directamente con **YouTube Shorts**, **TikTok**, **Instagram Reels**, **Facebook Reels**, **X (Twitter) Video**, **LinkedIn Video** y **Pinterest Video**, con exportaciones FFmpeg optimizadas por plataforma, generación de metadatos con IA, Calendario de contenido con arrastrar y soltar, Campañas de varios días, Analíticas posteriores a la publicación y automatización total por IA mediante **9 herramientas MCP**.

::: tip ¿Es la primera vez que configuras tus cuentas sociales?
Si aún no has conectado tus canales sociales, sigue primero nuestra **[Guía paso a paso para conectar cuentas sociales](./social-accounts-guide.md)**. Puedes conectar las 7 plataformas en menos de 2 minutos con **Publer**, **Buffer** o **Metricool**, o configurar aplicaciones de **OAuth 2.0 Nativo Directo** sin intermediarios de terceros.
:::

---

## 1. Navegación unificada del espacio de trabajo

![Panel unificado de proyectos con portadas WebGL2](../assets/screenshots/home-dashboard.png)
*Vista **Proyectos** con portadas WebGL2 automáticas, insignias de estado, filtros de formato y barra de navegación de distribución.*

Storia Studio separa la gestión de proyectos de la edición libre de distracciones:

- **Barra lateral minimalista del espacio de trabajo** — visible en todas las vistas de gestión:
  - **Proyectos** — explora tus proyectos con **Portadas WebGL2 automáticas**, filtros de relación de aspecto (`9:16`, `16:9`, `1:1`), plantillas rápidas e importación/exportación `.storia`.
  - **Editor** — abre el editor no lineal a pantalla completa (**la barra lateral se oculta automáticamente** para que el 100 % de tu pantalla pertenezca al viewport, al inspector y a la línea de tiempo).
  - **Assets** — biblioteca centralizada para los medios de tus proyectos, tu audio personal y tus Kits de Marca (*Brand Kits*).
  - **IA y MCP** — configuración en 1 clic para Claude Code, ChatGPT, Gemini, Codex, OpenCode y Google Antigravity.
  - **Publicador** — compositor de publicación rápida, cola persistente de tareas, plantillas de exportación e historial de publicaciones.
  - **Calendario** — planificador diario, semanal y mensual con reprogramación mediante arrastrar y soltar y Smart Scheduler con IA.
  - **Analíticas** — métricas de crecimiento multiplataforma, gráficas de retención/CTR/interacción, videos destacados y exportación en CSV/JSON.
  - **Cuentas** — centro de cuentas seguro con cifrado `AES-256-GCM` para puentes **Publer / Buffer / Metricool** y **OAuth 2.0 Nativo**.

### Portadas automáticas de proyectos

Cada tarjeta de proyecto en **Proyectos** muestra automáticamente una portada visual nítida:

1. **Captura automática desde WebGL2:** mientras trabajas en el Editor, Storia Studio captura un fotograma limpio en alta resolución desde el viewport WebGL2 (`POST /api/projects/:id/cover`) y lo guarda junto al proyecto.
2. **Renderizado en servidor bajo demanda:** si un proyecto se creó mediante MCP o aún no se ha abierto, puedes renderizar una portada directamente (`POST /api/projects/:id/cover/render`) o usar el generador **Miniatura / Portada** en la barra superior del Editor.

---

## 2. Flujo completo de publicación de principio a fin

![Auto Publisher, campañas activas y cola de publicación](../assets/screenshots/publisher-overview.png)
*Vista **Publisher**: selección de proyecto, cuentas destino, plantillas FFmpeg, tono/idioma de metadatos IA, **Campañas automatizadas** y **Cola de publicación**.*

Cuando un proyecto está listo (o su estado cambia a **Completado**), Auto Publisher ejecuta un pipeline local confiable de 7 etapas:

1. **Detección de finalización:** Storia Studio detecta automáticamente los proyectos completados y los deja disponibles de inmediato en el Publicador, el Calendario y el constructor de Campañas.
2. **Exportación FFmpeg optimizada por plataforma:** genera exactamente la relación de aspecto, resolución, tasa de bits (*bitrate*) y masterización de sonoridad a `-16 LUFS` que exige cada red social usando tus **Plantillas de exportación** reutilizables.
3. **Generación de metadatos con IA:** redacta **Títulos**, **Captions**, **Descripciones**, **Hashtags**, **Palabras clave** y **CTAs** adaptados a cada plataforma (por ejemplo, ganchos directos para TikTok, títulos orientados a SEO para YouTube Shorts y captions narrativos para Instagram Reels).
4. **Cola de publicación (SQLite WAL):** encola cada cuenta destino como una tarea persistente (`pending` → `scheduled` → `publishing` → `published`), evitando subidas duplicadas y respetando las cuotas diarias por cuenta.
5. **Entrega inmediata o programada:** publica al instante, en una fecha y hora exactas o en el mejor horario de interacción seleccionado por el **Smart Scheduler con IA**.
6. **Entrega confiable y reintentos:** sube el video mediante tu **puente Publer / Buffer / Metricool** configurado o tu **adaptador OAuth 2.0 Nativo**, con reintentos automáticos con retroceso exponencial (*exponential backoff*) y registros detallados de error ante cualquier fallo temporal de red.
7. **Analíticas posteriores a la publicación:** recopila métricas de rendimiento después de publicar y las retroalimenta al Smart Scheduler y al panel de Analíticas.

---

## 3. Plataformas compatibles y límites técnicos

Auto Publisher valida automáticamente la duración, el tamaño del archivo, la cantidad de caracteres y el límite de hashtags antes de subir:

| Plataforma | Aspecto por defecto | Duración máx. | Tamaño máx. | Título / Caption máx. | Hashtags máx. | Límite diario por defecto | ¿Requiere túnel público? |
|---|---|---:|---:|---:|---:|---:|---|
| **YouTube Shorts** | `9:16` | `180 s` (3 min) | `2,048 MB` | `100` / `5,000` | `15` | `6` | No (Subida reanudable directa) |
| **TikTok** | `9:16` | `600 s` (10 min) | `4,096 MB` | `150` / `2,200` | `10` | `10` | No (Subida directa por bloques) |
| **Instagram Reels** | `9:16` | `90 s` | `1,024 MB` | `120` / `2,200` | `20` | `25` | **Sí** (Nativo) / **No** (vía Publer) |
| **Facebook Reels** | `9:16` | `90 s` | `1,024 MB` | `120` / `2,200` | `12` | `25` | No (Binario directo) |
| **X (Twitter) Video** | `9:16` / `16:9` | `140 s` | `512 MB` | `280` / `280` | `4` | `20` | No (Bloques directos) |
| **LinkedIn Video** | `9:16` / `16:9` | `600 s` | `2,048 MB` | `200` / `3,000` | `5` | `10` | No (Binario directo) |
| **Pinterest Video** | `9:16` | `300 s` | `2,048 MB` | `100` / `500` | `8` | `20` | No (Subida directa) |

::: info ¿Cuándo se requiere un Cloudflare Tunnel?
- **Nunca se requiere** para **Publer API** (Publer recibe el MP4 directamente mediante subida binaria multipart de hasta 200 MB), **YouTube Shorts nativo**, **TikTok nativo**, **Facebook Reels nativo**, **X nativo**, **LinkedIn nativo** ni **Pinterest nativo**.
- **Sí se requiere** al publicar video mediante **Instagram Reels nativo**, **Buffer GraphQL API** o **Metricool API**, ya que esas APIs descargan el video desde una URL HTTPS temporal con vencimiento alojada por Storia Studio (`/api/publisher/media-stage/:token.mp4`, con soporte completo para `HEAD` y HTTP `Range 206`).
:::

---

## 4. Pipelines de exportación automática y plantillas reutilizables

Cada plataforma social puede usar una **Plantilla de exportación** dedicada guardada en SQLite (`export_templates`), para que no tengas que reconfigurar los ajustes de FFmpeg dos veces.

### Especificaciones integradas para video vertical y horizontal

| Relación de aspecto | Resoluciones compatibles | Presets de bitrate | Masterización de audio |
|---|---|---|---|
| **Vertical `9:16`** *(Shorts, Reels, TikTok, Pinterest)* | `1080×1920` (Full HD), `1440×2560` (2K QHD), `2160×3840` (4K UHD) | **Bajo** (subida rápida), **Estándar** (equilibrado), **Alto** (máxima nitidez) | 2 pasadas `-16 LUFS` EBU R128 |
| **Horizontal `16:9`** *(YouTube, X, LinkedIn)* | `1920×1080`, `2560×1440`, `3840×2160` | **Bajo**, **Estándar**, **Alto** | 2 pasadas `-16 LUFS` EBU R128 |
| **Cuadrado `1:1` / Vertical `4:5`** *(Instagram, LinkedIn)* | `1080×1080`, `1080×1350` | **Bajo**, **Estándar**, **Alto** | 2 pasadas `-16 LUFS` EBU R128 |

### Crear plantillas de exportación personalizadas
1. Abre **Publicador** y desplázate hasta **Plantillas de exportación**.
2. Elige la plataforma destino, resolución, FPS (`24`, `30`, `60`), preset de bitrate, objetivo de sonoridad (se recomienda `-16 LUFS`) y si deseas incrustar (*quemar*) los subtítulos.
3. Marca **Establecer como predeterminada** para esa plataforma y así aplicarla automáticamente cada vez que publiques o ejecutes una campaña.

---

## 5. Generador de metadatos con IA

En lugar de pegar el mismo texto en todas las redes sociales, Storia Studio genera **variaciones específicas por plataforma** a partir del título, la descripción, el guion y los subtítulos de tu proyecto.

### Ejemplo de salida — Proyecto: *"La caída de Roma"*

| Plataforma | Estilo generado |
|---|---|
| **YouTube Shorts** | **Título:** *"El colapso de Roma explicado en 60 segundos"* · Descripción SEO + `#Shorts #History #AncientRome` |
| **TikTok** | **Caption:** *"Roma no cayó por lo que crees — espera al punto de quiebre final..."* + hashtags en tendencia + CTA de retención |
| **Instagram Reels** | **Caption:** *"El imperio que cambió la historia para siempre. Guarda este reel para repasar los 3 momentos clave..."* + CTA para guardar/compartir |

### Tonos e idiomas compatibles

- **5 tonos:** `Educational` (Educativo), `Viral`, `Professional` (Profesional), `Storytelling` (Narrativo), `News` (Noticias)
- **6 idiomas:** `English (en)`, `Spanish (es)`, `Portuguese (pt)`, `Japanese (ja)`, `French (fr)`, `German (de)`
- **Plantillas de metadatos reutilizables:** guarda hashtags característicos de tu canal, avisos legales, enlaces de patrocinadores o CTAs predeterminados y aplícalos en un clic.

---

## 6. Calendario de contenido y Smart Scheduler con IA

![Calendario de contenido y Smart Scheduler IA](../assets/screenshots/publisher-calendar.png)
*Vista mensual del **Calendario** con publicaciones programadas, bandeja *drag-and-drop* inferior y horarios óptimos del **Smart Scheduler IA**.*

Abre **Calendario** desde la barra lateral izquierda para planificar visualmente semanas o meses de contenido.

### Vistas y acciones
- **Vistas Diaria / Semanal / Mensual:** cambia el nivel de detalle en cualquier momento con filtrado instantáneo por estado.
- **Insignias de estado:**
  - **Próximo (`scheduled` / `pending`)** — en cola para publicarse en una fecha futura.
  - **Publicado (`published`)** — ya disponible en la plataforma destino (haz clic para abrir la URL externa de la publicación).
  - **Fallido (`failed` / `retrying`)** — muestra el registro exacto del error y un botón **Reintentar** en 1 clic.
  - **Borrador (`draft`)** — guardado con metadatos y preset de exportación, pero aún no enviado a la cola.
- **Reprogramación con arrastrar y soltar:** arrastra cualquier tarjeta programada a otro día u horario; Storia Studio actualiza de inmediato la programación en SQLite.
- **Reprogramación masiva:** desplaza un lote completo de publicaciones futuras hacia adelante o hacia atrás por horas o días sin perder las reglas de espaciado.
- **Agrupación por lotes y prioridad en cola:** asigna mayor prioridad a lanzamientos urgentes para que se publiquen antes que el contenido atemporal en cola.

### Cómo elige las horas pico el Smart Scheduler con IA
Cuando haces clic en **Programación inteligente** (u omites una marca de tiempo explícita en `schedule_video`), Storia Studio analiza:
1. **Tus analíticas históricas** (vistas, retención y tasa de interacción por hora y día de la semana en tus cuentas conectadas).
2. **Referencias iniciales por plataforma** (por ejemplo, ventanas pico en YouTube Shorts `12:00 / 15:00 / 18:00 / 20:00`; TikTok `11:00 / 14:00 / 19:00 / 21:00`; LinkedIn mañanas laborables `08:00–12:00`).
3. **El espaciado actual de tu cola y tus límites diarios** para que nunca coincidan dos videos en la misma cuenta.

---

## 7. Campañas automatizadas de varios días

¿Tienes un catálogo acumulado de shorts terminados (por ejemplo, **20 videos completados** para publicar de forma constante durante **30 días**)? Usa **Campañas** para convertirlos en un calendario de publicación automático.

### Presets de campaña integrados

| Preset | Cadencia | Duración por defecto | Ideal para |
|---|---|---:|---|
| **Crecimiento diario** (`daily_growth`) | `1–2 publicaciones/día` | `30 días` | Crecimiento constante diario de audiencia en Shorts/Reels/TikTok |
| **Crecimiento agresivo** (`aggressive_growth`) | `3 publicaciones/día` | `14–30 días` | Pruebas rápidas multiplataforma e impulso viral |
| **Canal educativo** (`educational_channel`) | `1 publicación/día` | `30 días` | Series explicativas, historia, ciencia y tutoriales |
| **Canal narrativo** (`story_channel`) | `1–2 publicaciones/día` | `30 días` | Narrativas animadas episódicas con suspenso |
| **Promoción de marca** (`brand_promotion`) | `1 publicación/día` | `14 días` | Lanzamientos de producto, anuncios y publicación cruzada |

### Reglas de seguridad integradas
- **Sin spam por duplicados:** aplica una ventana de enfriamiento (*cooldown*) por proyecto en cada plataforma y elimina duplicados de programaciones idénticas `(project, account)`.
- **Intervalo mínimo entre publicaciones:** separa automáticamente los envíos por horas para que los algoritmos evalúen cada video de manera independiente.
- **Pausar / Reanudar / Cancelar en cualquier momento:** pausar una campaña detiene los espacios futuros pendientes sin afectar los videos ya publicados.

---

## 8. Cola de publicación y estados de tareas

Cada publicación se rastrea en la **Cola de publicación** persistente de SQLite (`queue_jobs` + `scheduled_posts`), que sobrevive a reinicios de la aplicación de forma limpia.

| Estado | Significado |
|---|---|
| `pending` | Creada y en espera de que el bucle de procesamiento o el pipeline de exportación comience. |
| `scheduled` | En espera hasta que llegue exactamente su marca de tiempo `scheduledAt`. |
| `publishing` | Exportando actualmente (si es necesario) y subiendo a la API social o al puente. |
| `published` | Publicada con éxito; el ID y la URL externa de la publicación quedaron registrados. |
| `retrying` | Error temporal (tiempo de espera de red / límite de tasa HTTP `429`); programada para reintento automático con retroceso exponencial. |
| `failed` | Se agotaron los reintentos máximos o ocurrió un error permanente (p. ej., token expirado o falta de túnel); revisa el registro de error y pulsa **Reintentar** tras corregirlo. |
| `canceled` | Cancelada manualmente por el usuario o por un agente de IA antes de salir publicada. |

---

## 9. Panel de analíticas y exportación de reportes

![Panel de analíticas multiplataforma](../assets/screenshots/publisher-analytics.png)
*Panel **Analíticas**: KPIs globales, tendencia diaria, comparativa por plataforma, top de videos y exportación **CSV** / **JSON** *(datos sandbox de ejemplo)*.*

Abre **Analíticas** para medir el rendimiento real posterior a la publicación en todas tus cuentas conectadas:

- **Tarjetas KPI de resumen:** Vistas totales, Tiempo de visualización, Tasa media de retención, Tasa de clics (**CTR**), Tasa de interacción, Me gusta, Comentarios, Compartidos y Seguidores ganados.
- **Gráficas de tendencia de crecimiento:** evolución diaria del rendimiento en ventanas de `7`, `30`, `90` o `365` días.
- **Tabla comparativa por plataforma:** compara vistas promedio, retención e interacción lado a lado entre YouTube Shorts, TikTok, Instagram Reels, Facebook Reels, X, LinkedIn y Pinterest.
- **Videos con mejor rendimiento:** clasificación con enlace directo a tu proyecto original de Storia Studio para replicar los formatos ganadores.
- **Exportar reportes:** descarga reportes limpios de analíticas en **CSV** o **JSON** en un clic para hojas de cálculo, clientes o patrocinadores.

::: tip Nota sobre cuentas puente y analíticas
Las publicaciones enviadas mediante **OAuth 2.0 Nativo** actualizan automáticamente estadísticas en vivo desde la API de analíticas de cada plataforma (como YouTube Analytics e Instagram Insights). Las publicaciones enviadas a través de puentes de terceros (**Publer**, **Buffer**, **Metricool**) quedan registradas en tu historial de publicaciones y pueden consultarse con todo detalle dentro del panel de analíticas de tu proveedor puente.
:::

---

## 10. Automatización de publicaciones con agentes de IA (9 herramientas MCP)

![Centro de control IA y MCP con 9 herramientas de Auto Publisher](../assets/screenshots/ai-mcp-workspace.png)
*Vista **IA y MCP** con generador de configuración listo para copiar y las 9 herramientas MCP de **Auto Publisher**.*

Cada capacidad de Auto Publisher está expuesta a través del servidor **Model Context Protocol (MCP)** de Storia Studio (`stdio` y Streamable HTTP `/mcp`), lo que permite que Claude Code, ChatGPT, Gemini, Codex, OpenCode o Google Antigravity planifiquen, generen metadatos, programen y revisen toda tu distribución social.

| Herramienta MCP | Qué hace |
|---|---|
| `publish_video` | Publica un proyecto completado de inmediato (o lo encola) en una o más cuentas conectadas, autogenerando exportaciones optimizadas y metadatos IA si se omiten. |
| `schedule_video` | Programa un proyecto en el Calendario de contenido en una marca de tiempo ISO-8601 específica o automáticamente en el mejor horario de interacción del Smart Scheduler con IA. |
| `cancel_publication` | Cancela una tarea o espacio del calendario en estado `pending`, `scheduled` o `retrying` antes de que se publique. |
| `connect_platform` | Inicia un flujo seguro de conexión OAuth 2.0 (la aprobación ocurre siempre de forma segura en el navegador local de escritorio bajo reglas Zero-Trust). |
| `disconnect_platform` | Desconecta una cuenta social vinculada y elimina sus credenciales cifradas *(solo desde el equipo de escritorio local)*. |
| `generate_metadata` | Genera títulos, captions, descripciones, hashtags, palabras clave y CTAs específicos por plataforma en 5 tonos y 6 idiomas. |
| `get_analytics` | Obtiene KPIs posteriores a la publicación (vistas, tiempo de visualización, retención, CTR, interacción, seguidores, comparativas por plataforma y videos destacados). |
| `get_queue` | Inspecciona todas las tareas de la cola de publicación filtradas por estado (`pending`, `scheduled`, `publishing`, `published`, `failed`, `retrying`, `canceled`) junto con las cuentas conectadas. |
| `create_campaign` | Lanza una campaña automatizada de varios días (p. ej., 20 videos en 30 días, 2 publicaciones/día) usando cualquier preset (`daily_growth`, `aggressive_growth`, `educational_channel`, `story_channel`, `brand_promotion`). |

### Prompts de IA listos para usar con Auto Publisher

::: details Ejemplo 1 — Generar metadatos y programar inteligentemente un video
> *"Usa `generate_metadata` para el proyecto `proj_fall_of_rome` en español con tono `storytelling` para YouTube Shorts, TikTok e Instagram Reels. Muéstrame los títulos y captions generados, y luego llama a `schedule_video` usando el Smart Scheduler para que cada plataforma publique en su mejor hora de interacción."*
:::

::: details Ejemplo 2 — Lanzar una campaña automatizada de 30 días
> *"Revisa mis cuentas conectadas con `get_queue` y luego usa `create_campaign` para crear una campaña `educational_channel` de 30 días llamada 'Mes de Historia Antigua' que publique 2 videos al día en mis cuentas de YouTube Shorts y TikTok sin duplicar proyectos."*
:::

::: details Ejemplo 3 — Auditoría semanal de analíticas
> *"Llama a `get_analytics` para los últimos 30 días. Dime qué plataforma tiene la mayor tasa de retención e interacción, lista mis 3 videos con mejor rendimiento y sugiéreme 3 temas de continuación basados en lo que mejor funcionó."*
:::

---

[← Guía rápida del editor](./editor-guide.md) · [Siguiente: Guía para conectar cuentas sociales →](./social-accounts-guide.md)
