<div align="center">

<img src="../../apps/desktop/src-tauri/icons/icon.png" alt="Storia Studio" width="112" height="112" />

# Storia Studio

**Локальная студия видеомонтажа и 2D/ретро-анимации (*local-first*) на движке WebGL2 (60 FPS) со 107 стилями визуального искусства и ИИ-режиссуры (9 флагманских + 98 Lemo-Opuscar), глобальным офлайн-менеджером шрифтов и живым управлением через ИИ (MCP).**

<p>
  <a href="../../README.md">English</a> ·
  <a href="./README.es.md">Español</a> ·
  <a href="./README.pt.md">Português</a> ·
  <a href="./README.fr.md">Français</a> ·
  <a href="./README.zh-CN.md">简体中文</a> ·
  <strong>Русский</strong> ·
  <a href="./README.hi.md">हिन्दी</a>
</p>

<p>
  <img src="../assets/badge-version.svg" alt="v0.2.5" />
  <img src="../assets/badge-platforms.svg" alt="Windows · macOS · Linux" />
  <img src="../assets/badge-engine.svg" alt="WebGL2 · Rust Tauri v2" />
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="Сообщество Discord" />
  </a>
</p>

<p>
  <a href="#загрузка-и-быстрый-старт">Скачать</a> ·
  <a href="../README.md">Документация</a> ·
  <a href="../releases-and-updates.md">Каналы Stable и Nightly</a> ·
  <a href="../../SECURITY.md">Безопасность</a> ·
  <a href="https://discord.gg/ahJM3hyFWr">Discord</a>
</p>


<br />

<img src="../assets/screenshots/editor-workspace.png" alt="Storia Studio — полноэкранный WebGL2 видеоредактор 60 FPS" width="100%" />

<p><sub><em>Полноэкранный WebGL2-редактор (60 FPS) с 2D-ригами, пословными караоке-субтитрами, инспектором и многодорожечными формами волн.</em></sub></p>

</div>

---

## Что такое Storia Studio?

**Storia Studio** — это локальный нелинейный видеоредактор (NLE) для авторов сюжетных, образовательных роликов, Shorts/Reels и 2D/ретро-анимации. Приложение работает **на 100% локально** на Windows, macOS и Linux, хранит проекты и ключи в зашифрованном виде на вашем компьютере и позволяет ИИ-агентам работать с таймлайном в реальном времени через **Model Context Protocol (MCP)**.

## Обзор интерфейса

<table>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/home-dashboard.png" alt="Единая панель проектов" width="100%" />
      <br /><sub><strong>Единая панель проектов</strong> — Автоматические WebGL2-обложки, фильтры <code>9:16</code> / <code>16:9</code> / <code>1:1</code> и быстрая навигация.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/styles-customization.png" alt="Сквозные стили анимации" width="100%" />
      <br /><sub><strong>107 стилей визуального искусства</strong> — Отдельный обзор <strong>Стили</strong> на главном экране: <strong>9 флагманских стилей Storia</strong> (Storia Editorial 2D, Cartoon &amp; 3D World, Kurzgesagt, 3D Clay, Paper Cutout, Sci-Tech Lab, Editorial Cutaway, Cozy Storytelling, Historical Cartoon) + <strong>98 киностилей Lemo-Opuscar</strong>.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/tts-model-hub.png" alt="TTS (12 движков) и Model Hub (BETA)" width="100%" />
      <br /><sub><strong>TTS (12 движков) и Model Hub (BETA)</strong> — Диагностика GPU/VRAM, оценка совместимости моделей Hugging Face и установка Python-рантаймов.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-calendar.png" alt="Календарь и AI Smart Scheduler" width="100%" />
      <br /><sub><strong>Календарь и AI Smart Scheduler</strong> — Планирование drag-and-drop для 7 соцсетей с лучшим временем публикации.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-analytics.png" alt="Панель аналитики" width="100%" />
      <br /><sub><strong>Панель аналитики</strong> — Просмотры, время просмотра, удержание, CTR, вовлечённость и экспорт CSV/JSON.</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/export-modal.png" alt="1:1 FFmpeg GPU-экспорт" width="100%" />
      <br /><sub><strong>1:1 FFmpeg GPU-экспорт</strong> — Параллельный рендер <code>NVENC</code> / <code>VideoToolbox</code> / <code>VAAPI</code>, motion blur и мастеринг <code>-16 LUFS</code>.</sub>
    </td>
  </tr>
</table>

## Ключевые возможности

| Возможность | Что входит |
|---|---|
| **Движок WebGL2 (60 FPS)** | Детерминированный предпросмотр в `9:16`, `16:9`, `1:1` и до **4K**, магнитный многодорожечный таймлайн с формами волн Web Audio, живой редактор SVG-кода и атомарная история Undo/Redo. |
| **107 стилей визуального искусства и ИИ-режиссуры** | Выделенный раздел **Стили** на главном экране: **9 флагманских стилей Storia** с SVG-обложками и подробными гайдами `SKILL.md` (**Storia Editorial 2D**, **Cozy Storytelling**, **Historical Cartoon**, **3D Clay & Toon Studio**, **Kurzgesagt**, **Paper Cutout**, **Sci-Tech Lab**, **Editorial Cutaway** и **Cartoon & 3D World** на базе `mromidev/claude-animated-shorts`), а также **98 киностилей Lemo-Opuscar** в 15 категориях (гайды `STYLE.md` — CC BY-NC 4.0, обложки — CC BY 4.0). |
| **Глобальный офлайн-менеджер шрифтов** | В **Настройки › Шрифты** можно импортировать локальные шрифты (`.ttf`, `.otf`, `.woff2`, `.woff`) или искать, просматривать в реальном времени и скачивать без API-ключа **2 290+ бесплатных шрифтов** из **Google Fonts**, **Fontshare** и **Fontsource** в `<modelsDir>/fonts/` с офлайн-паритетом 1:1 при экспорте FFmpeg. |
| **Артикулированные 2D-риги** | Инверсная кинематика (IK), 24 комплекта одежды по ролям, более 26 причёсок, позы, эмоции и поддержка модульных спрайтов. |
| **Субтитры, Whisper и TTS (12 провайдеров)** | 39 пресетов в стиле CapCut/Reels с пословной подсветкой караоке, офлайн-транскрибация **Whisper** и **12 движков TTS** (**Windows SAPI**, **macOS Say**, **Edge-TTS Neural $0**, **Hugging Face TTS Hub [BETA]**, **Google Gemini TTS**, **Google Cloud Chirp 3 HD**, **Piper ONNX**, **Kokoro-82M**, **ElevenLabs**, **VoiceStudio**, **OpenAI**, **Custom HTTP API**) с оценкой совместимости GPU/VRAM. |
| **Экспорт 1:1 через FFmpeg** | Параллельный рендеринг на GPU (`NVENC`) или CPU (`libx264`), субкадровое размытие движения и двухпроходная нормализация громкости **`-16 LUFS`**. |
| **Встроенные бесплатные библиотеки** | Миллионы SVG, иконок, музыки и SFX без API-ключей (**Openverse**, **Iconify**, **Wikimedia Commons**, **Internet Archive**, **OpenMoji**) с автоматическим `credits.txt`. |
| **Живой ИИ (MCP) и Zero-Trust** | Двусторонний `stdio` и Streamable HTTP `/mcp` с **OAuth 2.1 + PKCE**, безопасный мобильный доступ через туннель (`ngrok` / `Cloudflare`), хранилище `AES-256-GCM` и нативное приложение на **Rust (Tauri v2)**. |

## Загрузка и быстрый старт

### Десктопное приложение (Windows · macOS · Linux)

Скачайте установщик для вашей ОС на вкладке **Releases** этого репозитория:

- **Stable (`v*`):** стабильные релизы для ежедневной работы (`.exe`, `.msi`, `.dmg`, `.AppImage`, `.deb`, `.rpm`).
- **Nightly (`nightly`):** автоматическая сборка при каждом коммите в `master`. Вы можете переключаться между **Stable** и **Nightly** в **Настройки › Обновления** для установки в 1 клик с проверкой SHA-256 и автоматическим перезапуском.

При первом запуске открывается пошаговый **мастер настройки (Onboarding)** для выбора папок, бесплатных библиотек, голосовых моделей и сетевых параметров.

### Запуск из исходного кода

```bash
pnpm install
pnpm build
pnpm dev
```

## Документация

Подробные руководства находятся в папке [`docs/`](../README.md):

- **[Начало работы и установка](../getting-started.md)** — Требования, Onboarding, команды разработки и переменные окружения.
- **[Архитектура и движок](../architecture.md)** — Структура монорепозитория, 107 стилей визуального искусства, API шрифтов, риги и экспорт FFmpeg.
- **[MCP для ИИ и удалённый доступ](../mcp-and-remote.md)** — Настройка `stdio` и HTTP `/mcp`, OAuth 2.1, туннели и модель Zero-Trust.
- **[Релизы, каналы и обновления](../releases-and-updates.md)** — Автообновление Stable/Nightly и локальная сборка на Rust.
- **[Политика безопасности](../../SECURITY.md)** — Шифрование, изоляция локального администрирования и сообщения об уязвимостях.

## Сообщество

Присоединяйтесь к официальному серверу **Discord**, чтобы следить за новостями, обновлениями Stable/Nightly и будущими интеграциями Storia Studio:

<p>
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="Присоединиться к Discord Storia Studio" />
  </a>
</p>

## Лицензия

Copyright © 2026 Mairon Mayorga. Все права защищены.  
Полный текст лицензии доступен в [LICENSE.md](../../LICENSE.md).
