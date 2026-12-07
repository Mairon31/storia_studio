use std::env;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Locale {
    En,
    Es,
    Pt,
    Fr,
}

impl Locale {
    pub fn from_code(raw: &str) -> Option<Self> {
        let primary = raw
            .trim()
            .to_lowercase()
            .split(['-', '_', '.', '@'])
            .next()
            .unwrap_or("")
            .to_string();
        match primary.as_str() {
            "en" => Some(Self::En),
            "es" => Some(Self::Es),
            "pt" => Some(Self::Pt),
            "fr" => Some(Self::Fr),
            _ => None,
        }
    }

    pub fn as_str(&self) -> &'static str {
        match self {
            Self::En => "en",
            Self::Es => "es",
            Self::Pt => "pt",
            Self::Fr => "fr",
        }
    }

    pub fn detect_system() -> Self {
        for key in ["STORIA_LANG", "LC_ALL", "LC_MESSAGES", "LANG"] {
            if let Ok(val) = env::var(key) {
                if let Some(loc) = Self::from_code(&val) {
                    return loc;
                }
            }
        }
        Self::En
    }
}

pub struct DesktopStrings {
    pub boot_starting: &'static str,
    pub boot_probing: &'static str,
    pub boot_package_not_found: &'static str,
    pub boot_node_missing: &'static str,
    pub boot_node_hint: &'static str,
    pub boot_launching_prefix: &'static str,
    pub boot_start_error: &'static str,
    pub boot_timeout_error: &'static str,
    pub boot_connected_prefix: &'static str,
    pub tray_open: &'static str,
    pub tray_open_projects_view: &'static str,
    pub tray_open_browser: &'static str,
    pub tray_projects: &'static str,
    pub tray_background_on: &'static str,
    pub tray_background_off: &'static str,
    pub tray_restart: &'static str,
    pub tray_quit: &'static str,
    pub err_projects_not_ready: &'static str,
    pub err_url_scheme: &'static str,
    pub err_pick_folder: &'static str,
    pub err_pick_files: &'static str,
    pub filter_media_default: &'static str,
}

pub fn strings(locale: Locale) -> DesktopStrings {
    match locale {
        Locale::En => DesktopStrings {
            boot_starting: "Initializing Storia Studio local engine…",
            boot_probing: "Checking local runtime, Node.js and FFmpeg…",
            boot_package_not_found: "Could not locate the Storia Studio runtime package.",
            boot_node_missing: "Node.js 22+ is not installed on this machine.",
            boot_node_hint: "Install Node.js LTS (v22+) from nodejs.org and click Retry.",
            boot_launching_prefix: "Starting Storia Studio server on port",
            boot_start_error: "Failed to start the local server.",
            boot_timeout_error: "The local server did not respond in time.",
            boot_connected_prefix: "Connected to",
            tray_open: "Open Storia Studio",
            tray_open_projects_view: "Open project / Dashboard",
            tray_open_browser: "Open in web browser",
            tray_projects: "Open projects folder",
            tray_background_on: "✓ Run in background when closed",
            tray_background_off: "Run in background when closed",
            tray_restart: "Restart local server",
            tray_quit: "Quit (stop all processes)",
            err_projects_not_ready: "The projects folder is not ready yet.",
            err_url_scheme: "Only http:// or https:// URLs are allowed.",
            err_pick_folder: "Could not open folder picker",
            err_pick_files: "Could not open file picker",
            filter_media_default: "Media files",
        },
        Locale::Es => DesktopStrings {
            boot_starting: "Inicializando motor local de Storia Studio…",
            boot_probing: "Verificando runtime local, Node.js y FFmpeg…",
            boot_package_not_found: "No se pudo localizar el paquete de Storia Studio.",
            boot_node_missing: "Node.js 22+ no está instalado en este equipo.",
            boot_node_hint: "Instala Node.js LTS (v22+) desde nodejs.org y pulsa Reintentar.",
            boot_launching_prefix: "Iniciando servidor Storia Studio en puerto",
            boot_start_error: "Error al arrancar el servidor local.",
            boot_timeout_error: "El servidor no respondió a tiempo.",
            boot_connected_prefix: "Conectado a",
            tray_open: "Abrir Storia Studio",
            tray_open_projects_view: "Abrir proyecto / Dashboard",
            tray_open_browser: "Abrir en navegador web",
            tray_projects: "Abrir carpeta de proyectos",
            tray_background_on: "✓ Mantener en segundo plano al cerrar",
            tray_background_off: "Mantener en segundo plano al cerrar",
            tray_restart: "Reiniciar servidor local",
            tray_quit: "Salir (detener todos los procesos)",
            err_projects_not_ready: "La carpeta de proyectos aún no está lista.",
            err_url_scheme: "Solo se permiten URLs http:// o https://",
            err_pick_folder: "No se pudo abrir el selector de carpetas",
            err_pick_files: "No se pudo abrir el selector de archivos",
            filter_media_default: "Archivos multimedia",
        },
        Locale::Pt => DesktopStrings {
            boot_starting: "Inicializando motor local do Storia Studio…",
            boot_probing: "Verificando runtime local, Node.js e FFmpeg…",
            boot_package_not_found: "Não foi possível localizar o pacote do Storia Studio.",
            boot_node_missing: "Node.js 22+ não está instalado neste computador.",
            boot_node_hint: "Instale o Node.js LTS (v22+) em nodejs.org e clique em Tentar novamente.",
            boot_launching_prefix: "Iniciando servidor do Storia Studio na porta",
            boot_start_error: "Erro ao iniciar o servidor local.",
            boot_timeout_error: "O servidor local não respondeu a tempo.",
            boot_connected_prefix: "Conectado a",
            tray_open: "Abrir Storia Studio",
            tray_open_projects_view: "Abrir projeto / Painel",
            tray_open_browser: "Abrir no navegador web",
            tray_projects: "Abrir pasta de projetos",
            tray_background_on: "✓ Manter em segundo plano ao fechar",
            tray_background_off: "Manter em segundo plano ao fechar",
            tray_restart: "Reiniciar servidor local",
            tray_quit: "Sair (encerrar todos os processos)",
            err_projects_not_ready: "A pasta de projetos ainda não está pronta.",
            err_url_scheme: "Somente URLs http:// ou https:// são permitidas.",
            err_pick_folder: "Não foi possível abrir o seletor de pastas",
            err_pick_files: "Não foi possível abrir o seletor de arquivos",
            filter_media_default: "Arquivos de mídia",
        },
        Locale::Fr => DesktopStrings {
            boot_starting: "Initialisation du moteur local Storia Studio…",
            boot_probing: "Vérification du runtime local, Node.js et FFmpeg…",
            boot_package_not_found: "Impossible de localiser le paquet Storia Studio.",
            boot_node_missing: "Node.js 22+ n'est pas installé sur cet ordinateur.",
            boot_node_hint: "Installez Node.js LTS (v22+) depuis nodejs.org puis cliquez sur Réessayer.",
            boot_launching_prefix: "Démarrage du serveur Storia Studio sur le port",
            boot_start_error: "Erreur lors du démarrage du serveur local.",
            boot_timeout_error: "Le serveur local n'a pas répondu à temps.",
            boot_connected_prefix: "Connecté à",
            tray_open: "Ouvrir Storia Studio",
            tray_open_projects_view: "Ouvrir un projet / Tableau de bord",
            tray_open_browser: "Ouvrir dans le navigateur",
            tray_projects: "Ouvrir le dossier des projets",
            tray_background_on: "✓ Rester en arrière-plan à la fermeture",
            tray_background_off: "Rester en arrière-plan à la fermeture",
            tray_restart: "Redémarrer le serveur local",
            tray_quit: "Quitter (arrêter tous les processus)",
            err_projects_not_ready: "Le dossier des projets n'est pas encore prêt.",
            err_url_scheme: "Seules les URL http:// ou https:// sont autorisées.",
            err_pick_folder: "Impossible d'ouvrir le sélecteur de dossiers",
            err_pick_files: "Impossible d'ouvrir le sélecteur de fichiers",
            filter_media_default: "Fichiers multimédias",
        },
    }
}
