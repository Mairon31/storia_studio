# Guía para contribuir a Storia Studio

¡Gracias por tu interés en mejorar **Storia Studio**! Las correcciones de errores, mejoras de compatibilidad (Windows, macOS y Linux), optimizaciones, traducciones y mejoras de documentación son bienvenidas.

---

## 1. Alcance de los forks y licencia

Antes de hacer un fork o enviar un Pull Request, revisa [LICENSE.md](LICENSE.md) (Sección 4):

- **Permitido:** hacer fork del repositorio oficial **únicamente** para desarrollar, probar y enviar Pull Requests con correcciones de bugs, mejoras, traducciones o documentación hacia el repositorio oficial de Storia Studio.
- **No permitido:** publicar binarios, instaladores o releases independientes desde tu fork, redistribuir el software a terceros, mantener un fork independiente como producto alternativo/competidor o explotar el software comercialmente.
- **Derechos sobre contribuciones:** al abrir un Pull Request confirmas que tienes derecho a aportar ese código y otorgas al titular del copyright licencia perpetua, irrevocable y libre de regalías para integrarlo y distribuirlo dentro de Storia Studio conforme a `LICENSE.md`.

---

## 2. Cómo reportar un bug o proponer una mejora

Antes de abrir un issue, revisa si el problema ya fue reportado o comenta en nuestra comunidad de **[Discord](https://discord.gg/ahJM3hyFWr)**.

### Al reportar un error incluye:
1. **Sistema operativo y arquitectura:** ej. `Windows 11 x64`, `macOS 15 arm64`, `Ubuntu 22.04 x64`.
2. **Versión y canal instalado:** visible en **Ajustes › Actualizaciones** (ej. `v0.2.1 · Nightly · 55d5124` o `Estable`).
3. **Pasos exactos para reproducirlo:** qué hiciste, qué esperabas que ocurriera y qué ocurrió realmente.
4. **Logs o capturas:** mensajes de consola, errores del servidor o captura del problema (asegúrate de **no** incluir tokens ni API keys).

### Vulnerabilidades de seguridad
**No** reportes vulnerabilidades en issues públicos. Sigue el proceso privado indicado en [SECURITY.md](SECURITY.md).

---

## 3. Entorno de desarrollo local

### Requisitos
- **Node.js `>= 22.0.0`**
- **pnpm `11.6.0`** (`corepack enable`)
- **FFmpeg / ffprobe** disponible en el `PATH`
- **Rust estable (`rustup`)** *(solo si modificas `apps/desktop/src-tauri/`)*

### Preparación rápida

```bash
# 1. Haz fork del repositorio en GitHub y clona tu fork
git clone <url-de-tu-fork>
cd storia_studio

# 2. Configura upstream para mantener tu rama al día
git remote add upstream https://github.com/Mairon31/storia_studio.git

# 3. Crea una rama enfocada para tu cambio
git checkout -b fix/descripcion-corta

# 4. Instala dependencias y compila el workspace
pnpm install
pnpm build

# 5. Verifica tu entorno
pnpm doctor

# 6. Inicia el servidor local (:4310) y el editor (:5173)
pnpm dev
```

---

## 4. Estructura del monorepo

| Ruta | Qué contiene |
|---|---|
| `packages/schema` | Esquemas Zod, operaciones atómicas de proyecto, 107 estilos de arte visual (9 Insignia + 98 Lemo-Opuscar) y 39 presets de subtítulos. |
| `packages/renderer` | Motor WebGL2 PixiJS v8, shaders GLSL, rigs articulados y render determinista. |
| `apps/studio` | Interfaz web NLE en React 19 + Vite (escritorio y móvil). |
| `apps/server` | Servidor Fastify, persistencia, librerías, TTS, OAuth 2.1/MCP, actualizador y exportador FFmpeg. |
| `apps/mcp` | Servidor Model Context Protocol (`stdio` y Streamable HTTP `/mcp`). |
| `apps/desktop` | Wrapper nativo en Rust (Tauri v2), bandeja del sistema, diálogos nativos y launcher CLI. |
| `docs` | Documentación en Markdown y sitio VitePress para GitHub Pages. |

---

## 5. Verificaciones obligatorias antes de abrir un Pull Request

Ejecuta siempre la batería completa antes de enviar tu PR:

```bash
pnpm build
pnpm typecheck
pnpm test
```

Si tu cambio afecta áreas específicas, ejecuta también:

- **App Desktop Rust (`apps/desktop/src-tauri`):**
  ```bash
  cargo check --manifest-path apps/desktop/src-tauri/Cargo.toml --all-targets
  ```
- **Documentación / GitHub Pages (`docs/`):**
  ```bash
  pnpm docs:build
  ```

---

## 6. Reglas de calidad y seguridad para PRs

- **Commits claros:** usa prefijos descriptivos como `fix(audio): ...`, `feat(macos): ...`, `docs(mcp): ...`, `test(updater): ...`.
- **Cambios enfocados:** un PR por bug o mejora concreta facilita la revisión.
- **Pruebas:** añade o actualiza tests en `src/__tests__/` cuando corrijas un bug o agregues endpoints/lógica crítica.
- **Nunca subas secretos ni datos locales:** no incluyas `.env`, `models/`, `projects/`, `.vault.key` ni credenciales reales.
- **Conserva el modelo Zero-Trust:** cualquier endpoint sensible de administración local debe validar `checkStrictLocalAdminRequest(req)`, y toda descarga externa debe pasar por `safeFetchPublicUrl()`.
- **Sin dependencias innecesarias ni disparadores heurísticos en Rust:** en `apps/desktop/src-tauri`, evita invocar shells ocultos (`powershell.exe`, `cmd /C`, `taskkill`) y prefiere APIs nativas o plugins oficiales de Tauri.

---

## 7. Comunidad

Si quieres coordinar una mejora grande antes de implementarla o tienes dudas técnicas sobre la arquitectura, únete al **[Discord oficial de Storia Studio](https://discord.gg/ahJM3hyFWr)**.
