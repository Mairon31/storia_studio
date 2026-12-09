<div align="center">

<img src="../../apps/desktop/src-tauri/icons/icon.png" alt="Storia Studio" width="112" height="112" />

# Storia Studio

**本地优先（Local-first）的 2D 与复古风格视频剪辑及动画工作室：60 FPS WebGL2 渲染引擎、107 种视觉艺术与 AI 导演风格（9 款旗舰 + 98 款 Lemo-Opuscar）、全局离线字体管理器，以及基于 MCP 的实时 AI 协同创作。**

<p>
  <a href="../../README.md">English</a> ·
  <a href="./README.es.md">Español</a> ·
  <a href="./README.pt.md">Português</a> ·
  <a href="./README.fr.md">Français</a> ·
  <strong>简体中文</strong> ·
  <a href="./README.ru.md">Русский</a> ·
  <a href="./README.hi.md">हिन्दी</a>
</p>

<p>
  <img src="../assets/badge-version.svg" alt="v0.2.3" />
  <img src="../assets/badge-platforms.svg" alt="Windows · macOS · Linux" />
  <img src="../assets/badge-engine.svg" alt="WebGL2 · Rust Tauri v2" />
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="Discord 社区" />
  </a>
</p>

<p>
  <a href="#下载与快速开始">下载</a> ·
  <a href="../README.md">文档</a> ·
  <a href="../releases-and-updates.md">Stable 与 Nightly 通道</a> ·
  <a href="../../SECURITY.md">安全策略</a> ·
  <a href="https://discord.gg/ahJM3hyFWr">Discord</a>
</p>


<br />

<img src="../assets/screenshots/editor-workspace.png" alt="Storia Studio — 60 FPS WebGL2 无干扰视频编辑器" width="100%" />

<p><sub><em>全屏 60 FPS WebGL2 编辑器：关节 2D 角色绑定、逐词卡拉 OK 字幕、实时检查器与多轨音频波形。</em></sub></p>

</div>

---

## 什么是 Storia Studio？

**Storia Studio** 是一款专为叙事视频、科普教育、短视频（Shorts/Reels）以及 2D/复古动画创作者打造的本地非线性视频编辑器（NLE）。软件在 Windows、macOS 和 Linux 上**完全本地运行**，将项目文件与密钥加密保存在本地，并通过 **Model Context Protocol (MCP)** 让 AI 智能体与你实时协同编辑时间线。

## 界面预览

<table>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/home-dashboard.png" alt="统一项目面板" width="100%" />
      <br /><sub><strong>统一项目面板</strong> — 自动 WebGL2 封面预览、<code>9:16</code> / <code>16:9</code> / <code>1:1</code> 筛选与快捷侧栏。</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/styles-customization.png" alt="全流程动画风格" width="100%" />
      <br /><sub><strong>107 种视觉艺术与导演风格</strong> — 主界面的专属<strong>风格总览</strong>：<strong>9 款 Storia 旗舰风格</strong>（Storia Editorial 2D、Cartoon &amp; 3D World、Kurzgesagt、3D Clay、Paper Cutout、Sci-Tech Lab、Editorial Cutaway、Cozy Storytelling、Historical Cartoon）+ <strong>98 款 Lemo-Opuscar 电影风格</strong>。</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/tts-model-hub.png" alt="12 种 TTS 与模型中心 (BETA)" width="100%" />
      <br /><sub><strong>12 种 TTS 与模型中心 (BETA)</strong> — 实时 GPU/VRAM 硬件检测、Hugging Face 兼容性评分与一键 Python 运行时管理。</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-calendar.png" alt="内容日历与 AI 智能排期" width="100%" />
      <br /><sub><strong>内容日历与 AI 智能排期</strong> — 支持 7 大社交平台的拖拽排期与 AI 最佳发布时段推荐。</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="../assets/screenshots/publisher-analytics.png" alt="跨平台数据分析" width="100%" />
      <br /><sub><strong>跨平台数据分析</strong> — 播放量、观看时长、留存率、CTR、互动率图表及 CSV/JSON 导出。</sub>
    </td>
    <td align="center" width="50%">
      <img src="../assets/screenshots/export-modal.png" alt="1:1 FFmpeg GPU 导出" width="100%" />
      <br /><sub><strong>1:1 FFmpeg GPU 导出</strong> — 并行 <code>NVENC</code> / <code>VideoToolbox</code> / <code>VAAPI</code> 渲染、动态模糊与 <code>-16 LUFS</code> 响度母带。</sub>
    </td>
  </tr>
</table>

## 核心亮点

| 功能模块 | 特性说明 |
|---|---|
| **60 FPS WebGL2 渲染引擎** | 支持 `9:16`、`16:9`、`1:1` 及最高 **4K** 确定性预览，配备磁吸多轨时间线、Web Audio 波形、实时 SVG 代码编辑器以及原子级撤销/重做。 |
| **107 种视觉艺术与 AI 导演风格** | 独立于编辑器的主界面**风格总览**：**9 款 Storia 旗舰风格**（专属 SVG 封面与深度 `SKILL.md` 导演指南：**Storia Editorial 2D**、**Cozy Storytelling**、**Historical Cartoon**、**3D Clay & Toon Studio**、**Kurzgesagt**、**Paper Cutout**、**Sci-Tech Lab**、**Editorial Cutaway** 及改编自 `mromidev/claude-animated-shorts` 的 **Cartoon & 3D World**）+ **98 款 Lemo-Opuscar 电影风格**（15 个分类，文档遵循 CC BY-NC 4.0，封面遵循 CC BY 4.0）。 |
| **全局离线字体管理器** | 在 **设置 › 字体** 中拖拽导入多字重本地字体（`.ttf`、`.otf`、`.woff2`、`.woff`），或免 API Key 实时预览并下载来自 **Google Fonts**、**Fontshare** 与 **Fontsource** 的 **2,290+ 款免费字体**，离线保存至 `<modelsDir>/fonts/`，在编辑器与 FFmpeg 导出中 1:1 同步渲染。 |
| **2D 骨骼角色系统** | 反向动力学（IK）、24 种职业服饰、26+ 发型、姿态与表情平滑过渡，并支持自定义模块化精灵。 |
| **字幕、Whisper 与 12 引擎语音 TTS** | 内置 39 套动态卡拉 OK 字幕预设、离线 **Whisper** 语音转字幕，以及 **12 种 TTS 引擎**（**Windows SAPI**、**macOS Say**、**Edge-TTS 免费神经语音**、**Hugging Face TTS 模型中心 [BETA]**、**Google Gemini TTS**、**Google Cloud Chirp 3 HD**、**Piper ONNX**、**Kokoro-82M**、**ElevenLabs**、**VoiceStudio**、**OpenAI**、**自定义 HTTP API**），支持按本机 GPU/VRAM 评分下载本地模型。 |
| **1:1 FFmpeg 专业导出** | 多进程并行渲染、GPU（`NVENC`）或 CPU（`libx264`）编码、子帧动态模糊，以及两遍扫描 **`-16 LUFS`** 响度母带处理。 |
| **内置免费素材库** | 无需 API Key 即可使用数百万 CC0/CC-BY 矢量、图标、音乐与音效（**Openverse**、**Iconify**、**Wikimedia Commons**、**Internet Archive**、**OpenMoji**），并自动生成 `credits.txt` 版权署名。 |
| **实时 AI (MCP) 与零信任安全** | 支持 `stdio` 与 Streamable HTTP `/mcp`（**OAuth 2.1 + PKCE**）、安全移动端隧道（`ngrok` / `Cloudflare`）、`AES-256-GCM` 密钥保险库及原生 **Rust (Tauri v2)** 桌面应用。 |

## 下载与快速开始

### 桌面客户端（Windows · macOS · Linux）

请前往本仓库的 **Releases** 页面下载适用于你系统的原生安装包：

- **Stable（稳定版 `v*`）：** 适合日常创作与稳定生产（`.exe`、`.msi`、`.dmg`、`.AppImage`、`.deb`、`.rpm`）。
- **Nightly（每日构建 `nightly`）：** `master` 分支每次提交自动构建。可在 **设置 › 更新** 中自由切换 **Stable** 或 **Nightly** 通道，支持 SHA-256 校验后一键更新并自动重启。

首次启动时，6 步**引导向导（Onboarding）**将帮助你快速完成目录、免费素材库、语音模型和网络设置。

### 从源码运行

```bash
pnpm install
pnpm build
pnpm dev
```

## 文档中心

完整的安装与技术文档位于 [`docs/`](../README.md)：

- **[快速入门与安装](../getting-started.md)** — 环境要求、首次引导、开发命令与环境变量。
- **[架构与创作引擎](../architecture.md)** — Monorepo 结构、107 种视觉艺术风格、字体管理 API、骨骼系统与 FFmpeg 导出管线。
- **[MCP 与远程访问](../mcp-and-remote.md)** — `stdio` / HTTP `/mcp` 配置、OAuth 2.1、隧道与零信任安全。
- **[发布通道与自动更新](../releases-and-updates.md)** — Stable / Nightly 机制与 Rust 桌面端构建指南。
- **[安全策略](../../SECURITY.md)** — 加密保险库、本地管理隔离与漏洞反馈流程。

## 社区

欢迎加入 **Storia Studio 官方 Discord 社区**，获取最新动态、Stable/Nightly 更新通知、使用交流以及未来集成规划：

<p>
  <a href="https://discord.gg/ahJM3hyFWr">
    <img src="../assets/badge-discord.svg" alt="加入 Storia Studio Discord" />
  </a>
</p>

## 许可证

Copyright © 2026 Mairon Mayorga. 保留所有权利。  
完整许可条款请参阅 [LICENSE.md](../../LICENSE.md)。
