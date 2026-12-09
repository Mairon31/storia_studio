<script setup lang="ts">
import { computed, ref } from "vue";
import { useData, withBase } from "vitepress";
import ShortsDemoCard from "./ShortsDemoCard.vue";

type LocaleCode = "en" | "es" | "pt" | "fr";

const DISCORD_URL = "https://discord.gg/ahJM3hyFWr";
const REPO_URL = ["https://", "github.com/", "Mairon31/storia_studio"].join("");
const RELEASES_URL = `${REPO_URL}/releases`;

const { lang } = useData();

const locale = computed<LocaleCode>(() => {
  const code = (lang.value || "en").slice(0, 2).toLowerCase();
  if (code === "es" || code === "pt" || code === "fr") return code;
  return "en";
});

const prefix = computed(() => (locale.value === "en" ? "" : `/${locale.value}`));
const locHref = (path: string) => withBase(`${prefix.value}${path}`);

const copied = ref(false);
const quickCmd = "pnpm install && pnpm build && pnpm dev";

function copyCommand() {
  if (typeof navigator === "undefined" || !navigator.clipboard) return;
  navigator.clipboard.writeText(quickCmd).then(() => {
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1800);
  });
}

interface LandingCopy {
  metaText: string;
  titleLine1: string;
  titleLine2: string;
  leadBefore: string;
  leadEm: string;
  leadAfter: string;
  ctaDocs: string;
  ctaDiscord: string;
  kvChannels: string;
  kvChannelsVal: string;
  kvRender: string;
  kvAudio: string;
  kvAi: string;
  copyLabel: string;
  copiedLabel: string;
  capEyebrow: string;
  capHeading: string;
  demoEyebrow: string;
  demoHeading: string;
  demoLink: string;
  docsEyebrow: string;
  docsHeading: string;
  footerDocs: string;
  footerTutorial: string;
  footerSecurity: string;
  specs: { index: string; label: string; value: string; detail: string }[];
  guides: { step: string; title: string; desc: string; href: string }[];
}

const COPY: Record<LocaleCode, LandingCopy> = {
  en: {
    metaText: "Windows · macOS · Linux · Local-First",
    titleLine1: "2D video editing & animation",
    titleLine2: "on your machine, zero noise.",
    leadBefore: "Storia Studio",
    leadEm: "local-first",
    leadAfter:
      "non-linear video studio (NLE) with a 60 FPS WebGL2 engine, 107 visual art styles, global offline Fonts Manager, 1:1 FFmpeg export, and live AI control via MCP.",
    ctaDocs: "View Documentation",
    ctaDiscord: "Join Discord",
    kvChannels: "Channels",
    kvChannelsVal: "Stable (v*) · Nightly",
    kvRender: "Render",
    kvAudio: "Audio",
    kvAi: "AI Integration",
    copyLabel: "Copy",
    copiedLabel: "Copied",
    capEyebrow: "Capabilities",
    capHeading: "Built for end-to-end production",
    demoEyebrow: "Real AI + MCP test",
    demoHeading: "From a script to a ready-to-publish video",
    demoLink: "Read step-by-step tutorial →",
    docsEyebrow: "Documentation",
    docsHeading: "Technical guides, tutorials, and reference",
    footerDocs: "Documentation",
    footerTutorial: "MCP Tutorial",
    footerSecurity: "Security",
    specs: [
      {
        index: "01",
        label: "Deterministic engine",
        value: "WebGL2 · 60 FPS",
        detail:
          "Real-time preview in 9:16, 16:9, 1:1, and 4K with magnetic multi-track timeline, Web Audio waveforms, MP4/WebM B-roll, and live SVG editor.",
      },
      {
        index: "02",
        label: "Animation styles",
        value: "107 styles",
        detail:
          "Browse 9 Flagship Storia skills (Storia Editorial 2D, Cartoon & 3D World, Kurzgesagt, 3D Clay, Paper Cutout, Sci-Tech Lab, Editorial Cutaway, Cozy, Historical) + 98 Lemo-Opuscar film styles from the Workspace Styles Overview.",
      },
      {
        index: "03",
        label: "Exact export",
        value: "1:1 FFmpeg",
        detail:
          "Parallel GPU (NVENC, macOS VideoToolbox, VAAPI/QSV) or CPU export, sub-frame motion blur, and 2-pass -16 LUFS mastering.",
      },
      {
        index: "04",
        label: "Live AI & Auto Publisher",
        value: "77+ MCP · 7 Networks",
        detail:
          "Direct timeline + automated social publishing (Publer, Buffer, Metricool & Native OAuth2) with Claude Code, ChatGPT, Codex, OpenCode, Antigravity, and Gemini.",
      },
      {
        index: "05",
        label: "Local-first privacy",
        value: "Zero-Trust",
        detail:
          "Your projects and keys stay on your device under an AES-256-GCM vault, strict local-admin isolation, and anti-SSRF protection.",
      },
      {
        index: "06",
        label: "Native distribution",
        value: "Stable & Nightly",
        detail:
          "Native Rust (Tauri v2) desktop app for Windows, macOS, and Linux with SHA-256 verified internal updates and automatic restart.",
      },
    ],
    guides: [
      {
        step: "01",
        title: "Getting Started & Installation",
        desc: "OS prerequisites, Desktop installers, 6-step Onboarding wizard, and troubleshooting.",
        href: "/getting-started",
      },
      {
        step: "02",
        title: "Editor Quick Guide",
        desc: "Workspace panels, importing your own audio/SFX/music, Brand Kits, shortcuts, and 1:1 export.",
        href: "/editor-guide",
      },
      {
        step: "03",
        title: "Auto Publisher, Calendar & Analytics",
        desc: "Publish to 7 social networks with FFmpeg templates, AI metadata, Content Calendar, Campaigns, Analytics, and 9 MCP tools.",
        href: "/auto-publisher",
      },
      {
        step: "04",
        title: "Social Accounts Connection Guide",
        desc: "Step-by-step setup for Publer (direct MP4, no tunnel), Buffer, Metricool, and Native Direct OAuth 2.0 across all 7 platforms.",
        href: "/social-accounts-guide",
      },
      {
        step: "05",
        title: "Step-by-Step AI Tutorial (MCP)",
        desc: "Connect Gemini, ChatGPT, Claude Code, Codex, OpenCode, or Antigravity (with or without tunnel) + master prompt & demo.",
        href: "/mcp-tutorial",
      },
      {
        step: "06",
        title: "Help Center, FAQ & Troubleshooting",
        desc: "Fix Cloudflare 502 Bad Gateway routes, ngrok URLs, OAuth errors, FFmpeg/GPU exports, Project Covers, and .vault.key backups.",
        href: "/troubleshooting",
      },
      {
        step: "07",
        title: "Architecture & Creative Engine",
        desc: "Monorepo layout, 107 visual art & direction styles, Fonts Manager API, articulated 2D rigs, Auto Publisher SQLite engine, and FFmpeg pipeline.",
        href: "/architecture",
      },
      {
        step: "08",
        title: "MCP Technical Reference & Tunnels",
        desc: "RFC 9728 / OAuth 2.1 / CIMD endpoints, Cloudflare Persistent Tunnel Service URL, ngrok, mobile link, and Zero-Trust.",
        href: "/mcp-and-remote",
      },
      {
        step: "09",
        title: "Releases, Channels & Updates",
        desc: "How Stable and Nightly channels work, 1-click internal updater, and local Rust builds.",
        href: "/releases-and-updates",
      },
      {
        step: "10",
        title: "Security Policy",
        desc: "AES-256-GCM vault (bridges & OAuth), loopback isolation, SVG sanitization, and responsible vulnerability disclosure.",
        href: "/security",
      },
    ],
  },
  es: {
    metaText: "Windows · macOS · Linux · Local-First",
    titleLine1: "Edición y animación 2D",
    titleLine2: "en tu equipo, sin ruido.",
    leadBefore: "Storia Studio",
    leadEm: "local-first",
    leadAfter:
      "con motor WebGL2 a 60 FPS, 107 estilos de arte visual, gestor de fuentes offline, exportación 1:1 con FFmpeg y control en vivo por IA mediante MCP.",
    ctaDocs: "Ver documentación",
    ctaDiscord: "Unirse al Discord",
    kvChannels: "Canales",
    kvChannelsVal: "Estable (v*) · Nightly",
    kvRender: "Render",
    kvAudio: "Audio",
    kvAi: "Integración IA",
    copyLabel: "Copiar",
    copiedLabel: "Copiado",
    capEyebrow: "Capacidades",
    capHeading: "Diseñado para producir de principio a fin",
    demoEyebrow: "Prueba real con IA y MCP",
    demoHeading: "De un guion a un video listo para publicar",
    demoLink: "Ver tutorial paso a paso →",
    docsEyebrow: "Documentación",
    docsHeading: "Guías técnicas, tutoriales y referencia",
    footerDocs: "Documentación",
    footerTutorial: "Tutorial MCP",
    footerSecurity: "Seguridad",
    specs: [
      {
        index: "01",
        label: "Motor determinista",
        value: "WebGL2 · 60 FPS",
        detail:
          "Vista previa en tiempo real en 9:16, 16:9, 1:1 y 4K con línea de tiempo multipista, ondas Web Audio, B-roll MP4/WebM y edición SVG en vivo.",
      },
      {
        index: "02",
        label: "Estilos de animación",
        value: "107 estilos",
        detail:
          "Explora 9 estilos Insignia Storia (Storia Editorial 2D, Cartoon & 3D World, Kurzgesagt, 3D Clay, Paper Cutout, Sci-Tech Lab, Editorial Cutaway, Cozy, Historical) + 98 estilos de cine Lemo-Opuscar desde la vista Estilos.",
      },
      {
        index: "03",
        label: "Exportación exacta",
        value: "1:1 FFmpeg",
        detail:
          "Render paralelo por GPU (NVENC, VideoToolbox macOS, VAAPI/QSV) o CPU, motion blur sub-fotograma y masterización a -16 LUFS.",
      },
      {
        index: "04",
        label: "IA en vivo y Auto Publisher",
        value: "77+ MCP · 7 Redes",
        detail:
          "Dirige el editor y publica en automático (Publer, Buffer, Metricool y OAuth 2.0 nativo) con Claude Code, ChatGPT, Codex, OpenCode, Antigravity y Gemini.",
      },
      {
        index: "05",
        label: "Privacidad local-first",
        value: "Zero-Trust",
        detail:
          "Tus proyectos y claves residen en tu equipo bajo bóveda AES-256-GCM, aislamiento estricto de administración local y protección anti-SSRF.",
      },
      {
        index: "06",
        label: "Distribución nativa",
        value: "Estable & Nightly",
        detail:
          "Aplicación nativa en Rust (Tauri v2) para Windows, macOS y Linux con actualización interna verificada por SHA-256 y reinicio automático.",
      },
    ],
    guides: [
      {
        step: "01",
        title: "Primeros pasos e instalación",
        desc: "Requisitos por sistema operativo, instaladores Desktop, asistente inicial de 6 pasos y solución de problemas.",
        href: "/getting-started",
      },
      {
        step: "02",
        title: "Guía rápida del editor",
        desc: "Paneles del espacio de trabajo, importación de tus propios audios/SFX/música, Brand Kits, atajos y exportación 1:1.",
        href: "/editor-guide",
      },
      {
        step: "03",
        title: "Auto Publisher, Calendario y Analíticas",
        desc: "Publica en 7 redes con plantillas FFmpeg, metadatos IA, Calendario arrastrar y soltar, Campañas, Analíticas y 9 tools MCP.",
        href: "/auto-publisher",
      },
      {
        step: "04",
        title: "Guía para conectar cuentas sociales",
        desc: "Tutorial paso a paso para Publer (MP4 directo sin túnel), Buffer, Metricool y OAuth 2.0 nativo en las 7 plataformas.",
        href: "/social-accounts-guide",
      },
      {
        step: "05",
        title: "Tutorial paso a paso con IA (MCP)",
        desc: "Conecta Gemini, ChatGPT, Claude Code, Codex, OpenCode o Antigravity (con o sin túnel) + prompt maestro y demo.",
        href: "/mcp-tutorial",
      },
      {
        step: "06",
        title: "Centro de ayuda, FAQ y solución de problemas",
        desc: "Soluciona Cloudflare 502 Bad Gateway, URLs de ngrok, errores OAuth, exportación FFmpeg/GPU, portadas y respaldos.",
        href: "/troubleshooting",
      },
      {
        step: "07",
        title: "Arquitectura y motor creativo",
        desc: "Estructura del monorepo, 107 estilos de arte visual y dirección IA, API de fuentes, rigs 2D, motor SQLite del Auto Publisher y exportación FFmpeg.",
        href: "/architecture",
      },
      {
        step: "08",
        title: "Referencia técnica MCP y túneles",
        desc: "Endpoints RFC 9728 / OAuth 2.1 / CIMD, Service URL persistente de Cloudflare, ngrok, enlace móvil y Zero-Trust.",
        href: "/mcp-and-remote",
      },
      {
        step: "09",
        title: "Releases, canales y actualizaciones",
        desc: "Cómo funcionan los canales Estable y Nightly, actualización interna en 1 clic y builds locales en Rust.",
        href: "/releases-and-updates",
      },
      {
        step: "10",
        title: "Política de seguridad",
        desc: "Bóveda AES-256-GCM (puentes y OAuth), aislamiento loopback, sanitización SVG y reporte responsable.",
        href: "/security",
      },
    ],
  },
  pt: {
    metaText: "Windows · macOS · Linux · Local-First",
    titleLine1: "Edição e animação 2D",
    titleLine2: "na sua máquina, sem ruído.",
    leadBefore: "Storia Studio",
    leadEm: "local-first",
    leadAfter:
      "com motor WebGL2 a 60 FPS, 107 estilos de arte visual, gerenciador de fontes offline, exportação 1:1 com FFmpeg e controle ao vivo por IA via MCP.",
    ctaDocs: "Ver documentação",
    ctaDiscord: "Entrar no Discord",
    kvChannels: "Canais",
    kvChannelsVal: "Estável (v*) · Nightly",
    kvRender: "Render",
    kvAudio: "Áudio",
    kvAi: "Integração IA",
    copyLabel: "Copiar",
    copiedLabel: "Copiado",
    capEyebrow: "Capacidades",
    capHeading: "Feito para produzir do início ao fim",
    demoEyebrow: "Teste real com IA e MCP",
    demoHeading: "De um roteiro a um vídeo pronto para publicar",
    demoLink: "Ver tutorial passo a passo →",
    docsEyebrow: "Documentação",
    docsHeading: "Guias técnicos, tutoriais e referência",
    footerDocs: "Documentação",
    footerTutorial: "Tutorial MCP",
    footerSecurity: "Segurança",
    specs: [
      {
        index: "01",
        label: "Motor determinístico",
        value: "WebGL2 · 60 FPS",
        detail:
          "Prévia em tempo real em 9:16, 16:9, 1:1 e 4K com timeline multipista magnética, ondas Web Audio, B-roll MP4/WebM e editor SVG ao vivo.",
      },
      {
        index: "02",
        label: "Estilos de animação",
        value: "107 estilos",
        detail:
          "Explore 9 estilos Principais Storia (Storia Editorial 2D, Cartoon & 3D World, Kurzgesagt, 3D Clay, Paper Cutout, Sci-Tech Lab, Editorial Cutaway, Cozy, Historical) + 98 estilos de cinema Lemo-Opuscar na aba Estilos.",
      },
      {
        index: "03",
        label: "Exportação exata",
        value: "1:1 FFmpeg",
        detail:
          "Render paralelo por GPU (NVENC, VideoToolbox macOS, VAAPI/QSV) ou CPU, motion blur sub-quadro e masterização em 2 passadas a -16 LUFS.",
      },
      {
        index: "04",
        label: "IA ao vivo e Auto Publisher",
        value: "77+ MCP · 7 Redes",
        detail:
          "Dirija o editor e publique automaticamente (Publer, Buffer, Metricool e OAuth 2.0 nativo) com Claude Code, ChatGPT, Codex, OpenCode, Antigravity e Gemini.",
      },
      {
        index: "05",
        label: "Privacidade local-first",
        value: "Zero-Trust",
        detail:
          "Seus projetos e chaves ficam no seu computador sob cofre AES-256-GCM, isolamento estrito local e proteção anti-SSRF.",
      },
      {
        index: "06",
        label: "Distribuição nativa",
        value: "Estável & Nightly",
        detail:
          "App nativo em Rust (Tauri v2) para Windows, macOS e Linux com atualização interna verificada por SHA-256 e reinício automático.",
      },
    ],
    guides: [
      {
        step: "01",
        title: "Primeiros passos e instalação",
        desc: "Pré-requisitos por sistema operacional, instaladores Desktop, assistente inicial de 6 passos e solução de problemas.",
        href: "/getting-started",
      },
      {
        step: "02",
        title: "Guia rápido do editor",
        desc: "Painéis do espaço de trabalho, importação de áudios/SFX/música próprios, Brand Kits, atalhos e exportação 1:1.",
        href: "/editor-guide",
      },
      {
        step: "03",
        title: "Auto Publisher, Calendário e Analytics",
        desc: "Publique em 7 redes com modelos FFmpeg, metadados por IA, Calendário, Campanhas, Analytics e 9 ferramentas MCP.",
        href: "/auto-publisher",
      },
      {
        step: "04",
        title: "Guia para conectar contas sociais",
        desc: "Passo a passo para Publer (MP4 direto sem túnel), Buffer, Metricool e OAuth 2.0 nativo em todas as 7 plataformas.",
        href: "/social-accounts-guide",
      },
      {
        step: "05",
        title: "Tutorial passo a passo com IA (MCP)",
        desc: "Conecte Gemini, ChatGPT, Claude Code, Codex, OpenCode ou Antigravity (com ou sem túnel) + prompt mestre e demo.",
        href: "/mcp-tutorial",
      },
      {
        step: "06",
        title: "Central de ajuda, FAQ e solução de problemas",
        desc: "Resolva Cloudflare 502 Bad Gateway, URLs ngrok, erros OAuth, exportação FFmpeg/GPU, capas e backups .vault.key.",
        href: "/troubleshooting",
      },
      {
        step: "07",
        title: "Arquitetura e motor criativo",
        desc: "Estrutura do monorepo, 107 estilos de arte visual e direção IA, API de fontes, rigs 2D, motor SQLite do Auto Publisher e pipeline FFmpeg.",
        href: "/architecture",
      },
      {
        step: "08",
        title: "Referência técnica MCP e túneis",
        desc: "Endpoints RFC 9728 / OAuth 2.1 / CIMD, Service URL persistente do Cloudflare, ngrok, link móvel e Zero-Trust.",
        href: "/mcp-and-remote",
      },
      {
        step: "09",
        title: "Releases, canais e atualizações",
        desc: "Como funcionam os canais Estável e Nightly, atualização interna em 1 clique e builds locais em Rust.",
        href: "/releases-and-updates",
      },
      {
        step: "10",
        title: "Política de segurança",
        desc: "Cofre AES-256-GCM (pontes e OAuth), isolamento loopback, sanitização SVG e relato responsável.",
        href: "/security",
      },
    ],
  },
  fr: {
    metaText: "Windows · macOS · Linux · Local-First",
    titleLine1: "Montage et animation 2D",
    titleLine2: "sur votre machine, sans bruit.",
    leadBefore: "Storia Studio",
    leadEm: "local-first",
    leadAfter:
      "doté d'un moteur WebGL2 à 60 FPS, de 107 styles d'art visuel, d'un gestionnaire de polices hors ligne, d'un export 1:1 FFmpeg et d'un pilotage IA en direct via MCP.",
    ctaDocs: "Voir la documentation",
    ctaDiscord: "Rejoindre Discord",
    kvChannels: "Canaux",
    kvChannelsVal: "Stable (v*) · Nightly",
    kvRender: "Rendu",
    kvAudio: "Audio",
    kvAi: "Intégration IA",
    copyLabel: "Copier",
    copiedLabel: "Copié",
    capEyebrow: "Capacités",
    capHeading: "Conçu pour produire de bout en bout",
    demoEyebrow: "Test réel IA & MCP",
    demoHeading: "D'un script à une vidéo prête à publier",
    demoLink: "Lire le tutoriel pas à pas →",
    docsEyebrow: "Documentation",
    docsHeading: "Guides techniques, tutoriels et référence",
    footerDocs: "Documentation",
    footerTutorial: "Tutoriel MCP",
    footerSecurity: "Sécurité",
    specs: [
      {
        index: "01",
        label: "Moteur déterministe",
        value: "WebGL2 · 60 FPS",
        detail:
          "Aperçu temps réel en 9:16, 16:9, 1:1 et 4K avec timeline multipiste aimantée, formes d'onde Web Audio, B-roll MP4/WebM et éditeur SVG en direct.",
      },
      {
        index: "02",
        label: "Styles d'animation",
        value: "107 styles",
        detail:
          "Parcourez 9 styles Phares Storia (Storia Editorial 2D, Cartoon & 3D World, Kurzgesagt, 3D Clay, Paper Cutout, Sci-Tech Lab, Editorial Cutaway, Cozy, Historical) + 98 styles cinéma Lemo-Opuscar depuis la vue Styles.",
      },
      {
        index: "03",
        label: "Export exact",
        value: "1:1 FFmpeg",
        detail:
          "Rendu parallèle GPU (NVENC, macOS VideoToolbox, VAAPI/QSV) ou CPU, flou de mouvement sous-image et mastering 2 passes à -16 LUFS.",
      },
      {
        index: "04",
        label: "IA en direct & Auto Publisher",
        value: "77+ MCP · 7 Réseaux",
        detail:
          "Pilotez la timeline et publiez automatiquement (Publer, Buffer, Metricool & OAuth 2.0 natif) avec Claude Code, ChatGPT, Codex, OpenCode, Antigravity et Gemini.",
      },
      {
        index: "05",
        label: "Confidentialité locale",
        value: "Zero-Trust",
        detail:
          "Vos projets et clés restent sur votre appareil dans un coffre AES-256-GCM avec isolation stricte d'administration locale et protection anti-SSRF.",
      },
      {
        index: "06",
        label: "Distribution native",
        value: "Stable & Nightly",
        detail:
          "Application native Rust (Tauri v2) pour Windows, macOS et Linux avec mise à jour interne vérifiée par SHA-256 et redémarrage automatique.",
      },
    ],
    guides: [
      {
        step: "01",
        title: "Démarrage et installation",
        desc: "Prérequis par OS, installateurs Desktop, assistant d'initialisation en 6 étapes et dépannage.",
        href: "/getting-started",
      },
      {
        step: "02",
        title: "Guide rapide de l'éditeur",
        desc: "Panneaux de travail, import de vos audios/SFX/musiques, Brand Kits, raccourcis et export 1:1.",
        href: "/editor-guide",
      },
      {
        step: "03",
        title: "Auto Publisher, Calendrier & Analytique",
        desc: "Publiez sur 7 réseaux avec modèles FFmpeg, métadonnées IA, Calendrier, Campagnes, Analytique et 9 outils MCP.",
        href: "/auto-publisher",
      },
      {
        step: "04",
        title: "Guide de connexion des comptes sociaux",
        desc: "Tutoriel pas à pas pour Publer (MP4 direct sans tunnel), Buffer, Metricool et OAuth 2.0 natif sur 7 plateformes.",
        href: "/social-accounts-guide",
      },
      {
        step: "05",
        title: "Tutoriel IA pas à pas (MCP)",
        desc: "Connectez Gemini, ChatGPT, Claude Code, Codex, OpenCode ou Antigravity (avec ou sans tunnel) + prompt maître et démo.",
        href: "/mcp-tutorial",
      },
      {
        step: "06",
        title: "Centre d'aide, FAQ & dépannage",
        desc: "Résolvez Cloudflare 502 Bad Gateway, URLs ngrok, erreurs OAuth, export FFmpeg/GPU, couvertures et sauvegardes.",
        href: "/troubleshooting",
      },
      {
        step: "07",
        title: "Architecture et moteur créatif",
        desc: "Structure du monorepo, 107 styles d'art visuel et direction IA, API des polices, rigs 2D, moteur SQLite Auto Publisher et pipeline FFmpeg.",
        href: "/architecture",
      },
      {
        step: "08",
        title: "Référence technique MCP et tunnels",
        desc: "Points d'accès RFC 9728 / OAuth 2.1 / CIMD, Service URL persistant Cloudflare, ngrok, lien mobile et Zero-Trust.",
        href: "/mcp-and-remote",
      },
      {
        step: "09",
        title: "Releases, canaux et mises à jour",
        desc: "Fonctionnement des canaux Stable et Nightly, mise à jour interne en 1 clic et builds Rust locaux.",
        href: "/releases-and-updates",
      },
      {
        step: "10",
        title: "Politique de sécurité",
        desc: "Coffre AES-256-GCM (ponts & OAuth), isolation loopback, assainissement SVG et signalement responsable.",
        href: "/security",
      },
    ],
  },
};

const t = computed(() => COPY[locale.value]);
</script>

<template>
  <div class="st-landing">
    <!-- Hero -->
    <section class="st-hero">
      <div class="st-container">
        <div class="st-meta-row">
          <span class="st-pill">v0.2.3</span>
          <span class="st-meta-sep" aria-hidden="true">/</span>
          <span class="st-meta-text">{{ t.metaText }}</span>
        </div>

        <div class="st-hero-grid">
          <div class="st-hero-copy">
            <h1 class="st-title">
              {{ t.titleLine1 }}<br />
              {{ t.titleLine2 }}
            </h1>

            <p class="st-lead">
              <strong>{{ t.leadBefore }}</strong> — <em>{{ t.leadEm }}</em> {{ t.leadAfter }}
            </p>

            <div class="st-actions">
              <a class="st-btn st-btn-primary" :href="locHref('/getting-started')">
                <span>{{ t.ctaDocs }}</span>
                <svg
                  class="st-icon"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  aria-hidden="true"
                >
                  <path d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </a>

              <a
                class="st-btn st-btn-secondary"
                :href="DISCORD_URL"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg class="st-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path
                    d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
                  />
                </svg>
                <span>{{ t.ctaDiscord }}</span>
              </a>
            </div>
          </div>

          <!-- Architectural Monochrome Mark & Summary Panel -->
          <div class="st-hero-card">
            <div class="st-hero-card-top">
              <img
                class="st-mark st-mark-light"
                :src="withBase('/logo-light.svg')"
                alt="Storia Studio"
                width="52"
                height="52"
              />
              <img
                class="st-mark st-mark-dark"
                :src="withBase('/logo-dark.svg')"
                alt="Storia Studio"
                width="52"
                height="52"
              />
              <div class="st-card-id">
                <div class="st-card-name">Storia Studio</div>
                <div class="st-card-sub">Desktop NLE · Rust Tauri v2</div>
              </div>
            </div>

            <div class="st-kv-list">
              <div class="st-kv">
                <span>{{ t.kvChannels }}</span>
                <strong>{{ t.kvChannelsVal }}</strong>
              </div>
              <div class="st-kv">
                <span>{{ t.kvRender }}</span>
                <strong>PixiJS v8 · WebGL2 · NVENC / VideoToolbox</strong>
              </div>
              <div class="st-kv">
                <span>{{ t.kvAudio }}</span>
                <strong>Whisper · TTS · -16 LUFS</strong>
              </div>
              <div class="st-kv">
                <span>{{ t.kvAi }}</span>
                <strong>MCP + OAuth 2.1 + CIMD</strong>
              </div>
            </div>

            <div class="st-terminal">
              <code>{{ quickCmd }}</code>
              <button
                type="button"
                class="st-copy-btn"
                :aria-label="copied ? t.copiedLabel : t.copyLabel"
                @click="copyCommand"
              >
                {{ copied ? t.copiedLabel : t.copyLabel }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Hairline Capabilities Matrix -->
    <section class="st-section">
      <div class="st-container">
        <div class="st-section-head">
          <span class="st-eyebrow">{{ t.capEyebrow }}</span>
          <h2>{{ t.capHeading }}</h2>
        </div>

        <div class="st-spec-grid">
          <article v-for="item in t.specs" :key="item.index" class="st-spec-cell">
            <div class="st-spec-top">
              <span class="st-spec-num">{{ item.index }}</span>
              <span class="st-spec-label">{{ item.label }}</span>
            </div>
            <div class="st-spec-value">{{ item.value }}</div>
            <p class="st-spec-detail">{{ item.detail }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Real Production Test Demo -->
    <section class="st-section st-section-alt">
      <div class="st-container">
        <div class="st-section-head st-section-head-row">
          <div>
            <span class="st-eyebrow">{{ t.demoEyebrow }}</span>
            <h2>{{ t.demoHeading }}</h2>
          </div>
          <a class="st-inline-link" :href="locHref('/mcp-tutorial')">
            {{ t.demoLink }}
          </a>
        </div>

        <ShortsDemoCard video-id="z7JmIlhiaOs" />
      </div>
    </section>

    <!-- Documentation Index -->
    <section class="st-section">
      <div class="st-container">
        <div class="st-section-head">
          <span class="st-eyebrow">{{ t.docsEyebrow }}</span>
          <h2>{{ t.docsHeading }}</h2>
        </div>

        <div class="st-doc-list">
          <a
            v-for="guide in t.guides"
            :key="guide.step"
            class="st-doc-row"
            :href="locHref(guide.href)"
          >
            <span class="st-doc-step">{{ guide.step }}</span>
            <div class="st-doc-body">
              <div class="st-doc-title">{{ guide.title }}</div>
              <div class="st-doc-desc">{{ guide.desc }}</div>
            </div>
            <span class="st-doc-arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>

    <!-- Minimalist Footer -->
    <footer class="st-footer">
      <div class="st-container st-footer-inner">
        <div class="st-footer-left">
          <span class="st-footer-brand">Storia Studio</span>
          <span class="st-footer-copy">© 2026 Mairon Mayorga</span>
        </div>
        <nav class="st-footer-links" aria-label="Footer links">
          <a :href="locHref('/getting-started')">{{ t.footerDocs }}</a>
          <a :href="locHref('/mcp-tutorial')">{{ t.footerTutorial }}</a>
          <a :href="RELEASES_URL" target="_blank" rel="noopener noreferrer">Releases</a>
          <a :href="locHref('/security')">{{ t.footerSecurity }}</a>
          <a :href="DISCORD_URL" target="_blank" rel="noopener noreferrer">Discord</a>
          <a :href="REPO_URL" target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.st-landing {
  color: var(--st-ink);
  background: var(--st-surface);
  overflow-x: clip;
}

.st-container {
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 24px;
}

/* Hero */
.st-hero {
  padding: 72px 0 80px;
  border-bottom: 1px solid var(--st-border);
  background: radial-gradient(circle at 80% 0%, var(--st-surface-subtle) 0%, transparent 55%);
}

.st-meta-row {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  font-size: 12px;
  color: var(--st-ink-subtle);
  margin-bottom: 28px;
}

.st-pill {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  color: var(--st-ink);
  background: var(--st-surface-hover);
  border: 1px solid var(--st-border);
  padding: 2px 9px;
  border-radius: 999px;
}

.st-meta-sep {
  color: var(--st-border-strong);
}

.st-hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.9fr);
  gap: 48px;
  align-items: center;
}

.st-title {
  font-size: clamp(2rem, 4.4vw, 3.35rem);
  line-height: 1.08;
  letter-spacing: -0.04em;
  font-weight: 700;
  margin: 0 0 20px;
  color: var(--st-ink);
}

.st-lead {
  font-size: 16.5px;
  line-height: 1.65;
  color: var(--st-ink-muted);
  margin: 0 0 32px;
  max-width: 540px;
}

.st-lead strong {
  color: var(--st-ink);
  font-weight: 600;
}

.st-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.st-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none !important;
  transition: background-color 0.16s ease, border-color 0.16s ease;
  cursor: pointer;
}

.st-btn-primary {
  background: var(--st-btn-primary-bg);
  color: var(--st-btn-primary-fg) !important;
  border: 1px solid var(--st-btn-primary-bg);
}

.st-btn-primary:hover {
  background: var(--st-btn-primary-hover);
  border-color: var(--st-btn-primary-hover);
}

.st-btn-secondary {
  background: var(--st-surface);
  color: var(--st-ink) !important;
  border: 1px solid var(--st-border-strong);
}

.st-btn-secondary:hover {
  background: var(--st-surface-hover);
  border-color: var(--st-ink);
}

.st-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}

/* Right Architectural Card */
.st-hero-card {
  background: var(--st-surface-subtle);
  border: 1px solid var(--st-border);
  border-radius: 14px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.st-hero-card-top {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--st-border);
}

.st-mark {
  width: 48px;
  height: 48px;
  border-radius: 11px;
  flex-shrink: 0;
}

.st-mark-dark {
  display: none;
}

:global(.dark) .st-mark-light {
  display: none;
}

:global(.dark) .st-mark-dark {
  display: block;
}

.st-card-name {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--st-ink);
}

.st-card-sub {
  font-size: 12.5px;
  color: var(--st-ink-subtle);
  margin-top: 2px;
}

.st-kv-list {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.st-kv {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
}

.st-kv span {
  color: var(--st-ink-subtle);
  flex-shrink: 0;
}

.st-kv strong {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--st-ink);
  text-align: right;
  word-break: break-word;
}

.st-terminal {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--st-surface);
  border: 1px solid var(--st-border);
  border-radius: 9px;
  padding: 10px 12px;
  min-width: 0;
}

.st-terminal code {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--st-ink-muted);
  overflow-x: auto;
  white-space: nowrap;
  min-width: 0;
  flex: 1;
}

.st-copy-btn {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--st-ink);
  background: var(--st-surface-hover);
  border: 1px solid var(--st-border);
  border-radius: 6px;
  padding: 5px 10px;
  min-height: 30px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.st-copy-btn:hover {
  border-color: var(--st-border-strong);
}

/* Sections */
.st-section {
  padding: 72px 0;
  border-bottom: 1px solid var(--st-border);
}

.st-section-alt {
  background: var(--st-surface-subtle);
}

.st-section-head {
  margin-bottom: 36px;
}

.st-section-head-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.st-inline-link {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--st-ink);
  text-decoration: underline;
  text-decoration-color: var(--st-border-strong);
  text-underline-offset: 4px;
}

.st-inline-link:hover {
  text-decoration-color: var(--st-ink);
}

.st-eyebrow {
  display: inline-block;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--st-ink-subtle);
  margin-bottom: 8px;
}

.st-section-head h2 {
  font-size: clamp(1.4rem, 2.5vw, 1.95rem);
  letter-spacing: -0.03em;
  font-weight: 600;
  margin: 0;
  color: var(--st-ink);
}

/* Hairline Spec Matrix */
.st-spec-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-top: 1px solid var(--st-border);
  border-left: 1px solid var(--st-border);
}

.st-spec-cell {
  padding: 26px 24px;
  border-right: 1px solid var(--st-border);
  border-bottom: 1px solid var(--st-border);
  background: var(--st-surface);
  transition: background-color 0.16s ease;
}

.st-spec-cell:hover {
  background: var(--st-surface-subtle);
}

.st-spec-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 14px;
}

.st-spec-num {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: var(--st-ink-subtle);
}

.st-spec-label {
  font-size: 12px;
  color: var(--st-ink-subtle);
}

.st-spec-value {
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--st-ink);
  margin-bottom: 8px;
}

.st-spec-detail {
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--st-ink-muted);
  margin: 0;
}

/* Documentation Directory Rows */
.st-doc-list {
  display: flex;
  flex-direction: column;
  background: var(--st-surface);
  border-radius: 12px;
  border: 1px solid var(--st-border);
  overflow: hidden;
}

.st-doc-row {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 24px;
  align-items: center;
  gap: 16px;
  padding: 20px 22px;
  text-decoration: none !important;
  border-bottom: 1px solid var(--st-border);
  transition: background-color 0.15s ease;
}

.st-doc-row:last-child {
  border-bottom: none;
}

.st-doc-row:hover {
  background: var(--st-surface-hover);
}

.st-doc-step {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--st-ink-subtle);
}

.st-doc-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--st-ink);
  letter-spacing: -0.015em;
}

.st-doc-desc {
  font-size: 13.5px;
  color: var(--st-ink-muted);
  margin-top: 3px;
  line-height: 1.5;
}

.st-doc-arrow {
  font-size: 16px;
  color: var(--st-ink-subtle);
  text-align: right;
  transition: transform 0.15s ease, color 0.15s ease;
}

.st-doc-row:hover .st-doc-arrow {
  transform: translateX(3px);
  color: var(--st-ink);
}

/* Footer */
.st-footer {
  padding: 32px 0 44px;
  background: var(--st-surface);
}

.st-footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}

.st-footer-left {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
}

.st-footer-brand {
  font-weight: 600;
  color: var(--st-ink);
}

.st-footer-copy {
  color: var(--st-ink-subtle);
}

.st-footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 20px;
}

.st-footer-links a {
  font-size: 13px;
  color: var(--st-ink-muted);
  text-decoration: none;
  transition: color 0.15s ease;
}

.st-footer-links a:hover {
  color: var(--st-ink);
}

/* Responsive */
@media (max-width: 960px) {
  .st-hero {
    padding: 48px 0 56px;
  }

  .st-hero-grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }

  .st-spec-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .st-container {
    padding: 0 max(16px, env(safe-area-inset-right)) 0 max(16px, env(safe-area-inset-left));
  }

  .st-hero {
    padding: 32px 0 40px;
  }

  .st-meta-row {
    margin-bottom: 18px;
    font-size: 11.5px;
  }

  .st-title {
    font-size: clamp(1.75rem, 8vw, 2.25rem);
    margin-bottom: 16px;
  }

  .st-lead {
    font-size: 15px;
    margin-bottom: 24px;
  }

  .st-actions {
    flex-direction: column;
  }

  .st-btn {
    width: 100%;
    min-height: 46px;
  }

  .st-hero-card {
    padding: 18px;
    gap: 16px;
  }

  .st-spec-grid {
    grid-template-columns: 1fr;
  }

  .st-spec-cell {
    padding: 20px 18px;
  }

  .st-doc-row {
    grid-template-columns: 30px minmax(0, 1fr) 16px;
    gap: 10px;
    padding: 16px 14px;
  }

  .st-doc-title {
    font-size: 14.5px;
  }

  .st-doc-desc {
    font-size: 13px;
  }

  .st-section {
    padding: 44px 0;
  }

  .st-section-head {
    margin-bottom: 24px;
  }

  .st-footer-inner {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 420px) {
  .st-kv {
    flex-direction: column;
    gap: 2px;
  }

  .st-kv strong {
    text-align: left;
  }
}
</style>
