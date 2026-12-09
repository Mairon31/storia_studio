import { defineConfig } from "vitepress";

const REPO_BASE = ["https://", "github.com/", "Mairon31/storia_studio"].join("");
const DISCORD_URL = "https://discord.gg/ahJM3hyFWr";

export default defineConfig({
  title: "Storia Studio",
  base: process.env.DOCS_BASE ?? "/storia_studio/",
  cleanUrls: true,
  lastUpdated: false,
  appearance: true,
  srcExclude: ["README.md", "i18n/**"],

  head: [
    ["meta", { name: "viewport", content: "width=device-width, initial-scale=1.0, viewport-fit=cover" }],
    ["link", { rel: "icon", type: "image/svg+xml", href: "/storia_studio/favicon.svg" }],
    ["meta", { name: "theme-color", content: "#ffffff" }],
    ["meta", { property: "og:title", content: "Storia Studio — Documentation" }],
    [
      "meta",
      {
        property: "og:description",
        content:
          "Local-first 2D & Retro video editor with 60 FPS WebGL2 preview, 107 visual art styles, offline Fonts Manager, 1:1 FFmpeg export, Auto Publisher (Publer/Buffer/Metricool & OAuth2), and live AI control via MCP.",
      },
    ],
  ],

  locales: {
    root: {
      label: "English",
      lang: "en-US",
      description:
        "Local-first 2D & Retro video editor with 60 FPS WebGL2 engine, 107 visual art styles, offline Fonts Manager, Auto Publisher, and live AI control via MCP.",
      themeConfig: {
        nav: [
          { text: "Home", link: "/" },
          {
            text: "Documentation",
            link: "/getting-started",
            activeMatch:
              "^/(getting-started|editor-guide|tts-and-model-hub|architecture|mcp-tutorial|mcp-and-remote|releases-and-updates|security)",
          },
          {
            text: "Auto Publisher",
            link: "/auto-publisher",
            activeMatch: "^/(auto-publisher|social-accounts-guide)",
          },
          { text: "AI Tutorial (MCP)", link: "/mcp-tutorial" },
          { text: "Help & FAQ", link: "/troubleshooting" },
          { text: "Discord", link: DISCORD_URL },
        ],
        sidebar: [
          {
            text: "Getting Started",
            items: [
              { text: "Installation & Setup", link: "/getting-started" },
              { text: "Editor Quick Guide", link: "/editor-guide" },
              { text: "TTS Suite & Model Hub (BETA)", link: "/tts-and-model-hub" },
              { text: "Architecture & Engine", link: "/architecture" },
            ],
          },
          {
            text: "Auto Publisher & Social Accounts",
            items: [
              { text: "Publisher, Calendar & Analytics", link: "/auto-publisher" },
              { text: "Connect Social Accounts (Step-by-Step)", link: "/social-accounts-guide" },
            ],
          },
          {
            text: "AI (MCP) & Remote Access",
            items: [
              { text: "Step-by-Step AI Tutorial (MCP)", link: "/mcp-tutorial" },
              { text: "MCP Technical Reference & Tunnels", link: "/mcp-and-remote" },
            ],
          },
          {
            text: "Help, Distribution & Trust",
            items: [
              { text: "Help Center & Troubleshooting", link: "/troubleshooting" },
              { text: "Releases, Channels & Updates", link: "/releases-and-updates" },
              { text: "Security Policy", link: "/security" },
            ],
          },
        ],
        outline: { level: [2, 3], label: "On this page" },
        docFooter: { prev: "Previous", next: "Next" },
        darkModeSwitchLabel: "Appearance",
        lightModeSwitchTitle: "Switch to light theme",
        darkModeSwitchTitle: "Switch to dark theme",
        sidebarMenuLabel: "Menu",
        returnToTopLabel: "Back to top",
        langMenuLabel: "Language",
      },
    },

    es: {
      label: "Español",
      lang: "es-ES",
      link: "/es/",
      description:
        "Editor de video 2D y retro local-first con motor WebGL2 a 60 FPS, 107 estilos de arte visual, gestor de fuentes offline, Auto Publisher y control en vivo por IA mediante MCP.",
      themeConfig: {
        nav: [
          { text: "Inicio", link: "/es/" },
          {
            text: "Documentación",
            link: "/es/getting-started",
            activeMatch:
              "^/es/(getting-started|editor-guide|tts-and-model-hub|architecture|mcp-tutorial|mcp-and-remote|releases-and-updates|security)",
          },
          {
            text: "Auto Publisher",
            link: "/es/auto-publisher",
            activeMatch: "^/es/(auto-publisher|social-accounts-guide)",
          },
          { text: "Tutorial IA (MCP)", link: "/es/mcp-tutorial" },
          { text: "Ayuda y FAQ", link: "/es/troubleshooting" },
          { text: "Discord", link: DISCORD_URL },
        ],
        sidebar: [
          {
            text: "Comenzar",
            items: [
              { text: "Primeros pasos e instalación", link: "/es/getting-started" },
              { text: "Guía rápida del editor", link: "/es/editor-guide" },
              { text: "Suite TTS y Hub de Modelos (BETA)", link: "/es/tts-and-model-hub" },
              { text: "Arquitectura y motor creativo", link: "/es/architecture" },
            ],
          },
          {
            text: "Auto Publisher y Cuentas Sociales",
            items: [
              { text: "Publisher, Calendario y Analíticas", link: "/es/auto-publisher" },
              { text: "Conectar cuentas sociales (Paso a paso)", link: "/es/social-accounts-guide" },
            ],
          },
          {
            text: "IA (MCP) y acceso remoto",
            items: [
              { text: "Tutorial paso a paso con IA (MCP)", link: "/es/mcp-tutorial" },
              { text: "Referencia técnica MCP y túneles", link: "/es/mcp-and-remote" },
            ],
          },
          {
            text: "Ayuda, distribución y confianza",
            items: [
              { text: "Centro de ayuda y solución de problemas", link: "/es/troubleshooting" },
              { text: "Releases, canales y actualizaciones", link: "/es/releases-and-updates" },
              { text: "Política de seguridad", link: "/es/security" },
            ],
          },
        ],
        outline: { level: [2, 3], label: "En esta página" },
        docFooter: { prev: "Anterior", next: "Siguiente" },
        darkModeSwitchLabel: "Apariencia",
        lightModeSwitchTitle: "Cambiar a modo claro",
        darkModeSwitchTitle: "Cambiar a modo oscuro",
        sidebarMenuLabel: "Menú",
        returnToTopLabel: "Volver arriba",
        langMenuLabel: "Idioma",
      },
    },

    pt: {
      label: "Português",
      lang: "pt-BR",
      link: "/pt/",
      description:
        "Editor de vídeo 2D e retrô local-first com motor WebGL2 a 60 FPS, 107 estilos de arte visual, gerenciador de fontes offline, Auto Publisher e controle ao vivo por IA via MCP.",
      themeConfig: {
        nav: [
          { text: "Início", link: "/pt/" },
          {
            text: "Documentação",
            link: "/pt/getting-started",
            activeMatch:
              "^/pt/(getting-started|editor-guide|tts-and-model-hub|architecture|mcp-tutorial|mcp-and-remote|releases-and-updates|security)",
          },
          {
            text: "Auto Publisher",
            link: "/pt/auto-publisher",
            activeMatch: "^/pt/(auto-publisher|social-accounts-guide)",
          },
          { text: "Tutorial IA (MCP)", link: "/pt/mcp-tutorial" },
          { text: "Ajuda e FAQ", link: "/pt/troubleshooting" },
          { text: "Discord", link: DISCORD_URL },
        ],
        sidebar: [
          {
            text: "Começar",
            items: [
              { text: "Primeiros passos e instalação", link: "/pt/getting-started" },
              { text: "Guia rápido do editor", link: "/pt/editor-guide" },
              { text: "Suíte TTS e Hub de Modelos (BETA)", link: "/pt/tts-and-model-hub" },
              { text: "Arquitetura e motor criativo", link: "/pt/architecture" },
            ],
          },
          {
            text: "Auto Publisher e Contas Sociais",
            items: [
              { text: "Publisher, Calendário e Analytics", link: "/pt/auto-publisher" },
              { text: "Conectar contas sociais (Passo a passo)", link: "/pt/social-accounts-guide" },
            ],
          },
          {
            text: "IA (MCP) e acesso remoto",
            items: [
              { text: "Tutorial passo a passo com IA (MCP)", link: "/pt/mcp-tutorial" },
              { text: "Referência técnica MCP e túneis", link: "/pt/mcp-and-remote" },
            ],
          },
          {
            text: "Ajuda, distribuição e confiança",
            items: [
              { text: "Central de ajuda e solução de problemas", link: "/pt/troubleshooting" },
              { text: "Releases, canais e atualizações", link: "/pt/releases-and-updates" },
              { text: "Política de segurança", link: "/pt/security" },
            ],
          },
        ],
        outline: { level: [2, 3], label: "Nesta página" },
        docFooter: { prev: "Anterior", next: "Próximo" },
        darkModeSwitchLabel: "Aparência",
        lightModeSwitchTitle: "Mudar para modo claro",
        darkModeSwitchTitle: "Mudar para modo escuro",
        sidebarMenuLabel: "Menu",
        returnToTopLabel: "Voltar ao topo",
        langMenuLabel: "Idioma",
      },
    },

    fr: {
      label: "Français",
      lang: "fr-FR",
      link: "/fr/",
      description:
        "Éditeur vidéo 2D et rétro local-first avec moteur WebGL2 à 60 FPS, 107 styles d'art visuel, gestionnaire de polices hors ligne, Auto Publisher et pilotage IA en direct via MCP.",
      themeConfig: {
        nav: [
          { text: "Accueil", link: "/fr/" },
          {
            text: "Documentation",
            link: "/fr/getting-started",
            activeMatch:
              "^/fr/(getting-started|editor-guide|tts-and-model-hub|architecture|mcp-tutorial|mcp-and-remote|releases-and-updates|security)",
          },
          {
            text: "Auto Publisher",
            link: "/fr/auto-publisher",
            activeMatch: "^/fr/(auto-publisher|social-accounts-guide)",
          },
          { text: "Tutoriel IA (MCP)", link: "/fr/mcp-tutorial" },
          { text: "Aide & FAQ", link: "/fr/troubleshooting" },
          { text: "Discord", link: DISCORD_URL },
        ],
        sidebar: [
          {
            text: "Démarrer",
            items: [
              { text: "Démarrage et installation", link: "/fr/getting-started" },
              { text: "Guide rapide de l'éditeur", link: "/fr/editor-guide" },
              { text: "Suite TTS & Hub de Modèles (BETA)", link: "/fr/tts-and-model-hub" },
              { text: "Architecture et moteur créatif", link: "/fr/architecture" },
            ],
          },
          {
            text: "Auto Publisher & Comptes Sociaux",
            items: [
              { text: "Publisher, Calendrier & Analytique", link: "/fr/auto-publisher" },
              { text: "Connecter les comptes sociaux (Pas à pas)", link: "/fr/social-accounts-guide" },
            ],
          },
          {
            text: "IA (MCP) et accès distant",
            items: [
              { text: "Tutoriel IA pas à pas (MCP)", link: "/fr/mcp-tutorial" },
              { text: "Référence technique MCP et tunnels", link: "/fr/mcp-and-remote" },
            ],
          },
          {
            text: "Aide, distribution et confiance",
            items: [
              { text: "Centre d'aide et dépannage", link: "/fr/troubleshooting" },
              { text: "Releases, canaux et mises à jour", link: "/fr/releases-and-updates" },
              { text: "Politique de sécurité", link: "/fr/security" },
            ],
          },
        ],
        outline: { level: [2, 3], label: "Sur cette page" },
        docFooter: { prev: "Précédent", next: "Suivant" },
        darkModeSwitchLabel: "Apparence",
        lightModeSwitchTitle: "Passer en mode clair",
        darkModeSwitchTitle: "Passer en mode sombre",
        sidebarMenuLabel: "Menu",
        returnToTopLabel: "Haut de page",
        langMenuLabel: "Langue",
      },
    },
  },

  themeConfig: {
    logo: {
      light: "/logo-light.svg",
      dark: "/logo-dark.svg",
      alt: "Storia Studio",
    },
    siteTitle: "Storia Studio",

    socialLinks: [
      { icon: "discord", link: DISCORD_URL, ariaLabel: "Storia Studio Discord" },
      { icon: "github", link: REPO_BASE, ariaLabel: "GitHub Repository" },
    ],

    search: {
      provider: "local",
      options: {
        locales: {
          es: {
            translations: {
              button: { buttonText: "Buscar", buttonAriaLabel: "Buscar en la documentación" },
              modal: {
                displayDetails: "Mostrar detalles",
                resetButtonTitle: "Limpiar búsqueda",
                backButtonTitle: "Cerrar búsqueda",
                noResultsText: "Sin resultados para",
                footer: { selectText: "abrir", navigateText: "navegar", closeText: "cerrar" },
              },
            },
          },
          pt: {
            translations: {
              button: { buttonText: "Buscar", buttonAriaLabel: "Buscar na documentação" },
              modal: {
                displayDetails: "Mostrar detalhes",
                resetButtonTitle: "Limpar busca",
                backButtonTitle: "Fechar busca",
                noResultsText: "Sem resultados para",
                footer: { selectText: "abrir", navigateText: "navegar", closeText: "fechar" },
              },
            },
          },
          fr: {
            translations: {
              button: { buttonText: "Rechercher", buttonAriaLabel: "Rechercher dans la documentation" },
              modal: {
                displayDetails: "Afficher les détails",
                resetButtonTitle: "Effacer la recherche",
                backButtonTitle: "Fermer la recherche",
                noResultsText: "Aucun résultat pour",
                footer: { selectText: "ouvrir", navigateText: "naviguer", closeText: "fermer" },
              },
            },
          },
        },
      },
    },
  },
});
