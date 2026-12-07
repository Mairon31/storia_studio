export type SupportedLocale = "en" | "es" | "pt" | "fr";

export interface LocaleDescriptor {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  bcp47: string;
}

export const SUPPORTED_LOCALES: readonly LocaleDescriptor[] = [
  { code: "en", name: "English", nativeName: "English", bcp47: "en-US" },
  { code: "es", name: "Spanish", nativeName: "Español", bcp47: "es-ES" },
  { code: "pt", name: "Portuguese", nativeName: "Português", bcp47: "pt-BR" },
  { code: "fr", name: "French", nativeName: "Français", bcp47: "fr-FR" },
] as const;

export const DEFAULT_LOCALE: SupportedLocale = "en";

export function normalizeLocale(
  raw?: string | null,
  fallback: SupportedLocale = DEFAULT_LOCALE,
): SupportedLocale {
  if (!raw || typeof raw !== "string") return fallback;
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return fallback;
  // Support Accept-Language lists like "fr-FR,fr;q=0.9,en;q=0.8"
  const candidates = cleaned
    .split(",")
    .map((part) => part.split(";")[0]?.trim() ?? "")
    .filter(Boolean);
  for (const tag of candidates) {
    const primary = tag.split(/[-_]/)[0] ?? "";
    if (primary === "en" || primary === "es" || primary === "pt" || primary === "fr") {
      return primary;
    }
  }
  return fallback;
}

export function resolveRequestLocale(
  req: {
    headers?: Record<string, string | string[] | undefined>;
    query?: unknown;
  },
  fallback: SupportedLocale = DEFAULT_LOCALE,
): SupportedLocale {
  const q = req.query as Record<string, unknown> | undefined;
  if (q && typeof q.lang === "string" && q.lang.trim()) {
    return normalizeLocale(q.lang, fallback);
  }
  const xLang = req.headers?.["x-storia-lang"];
  if (typeof xLang === "string" && xLang.trim()) {
    return normalizeLocale(xLang, fallback);
  }
  const acceptLang = req.headers?.["accept-language"];
  if (typeof acceptLang === "string" && acceptLang.trim()) {
    return normalizeLocale(acceptLang, fallback);
  }
  return fallback;
}

type ServerMessageKey =
  | "project_not_found"
  | "validation_error"
  | "remote_auth_required"
  | "too_many_requests"
  | "mcp_disabled"
  | "invalid_folder_path"
  | "update_up_to_date"
  | "update_up_to_date_stable"
  | "update_up_to_date_nightly"
  | "update_switch_to_nightly"
  | "update_switch_to_stable"
  | "update_newer_local_than_nightly"
  | "update_new_nightly_commit"
  | "update_new_nightly_available"
  | "update_new_nightly_published"
  | "update_new_stable"
  | "update_no_nightly_release"
  | "update_no_stable_release"
  | "update_http_error"
  | "update_no_package"
  | "update_download_failed"
  | "update_sha_failed"
  | "oauth_title"
  | "oauth_heading"
  | "oauth_subtitle"
  | "oauth_client"
  | "oauth_destination"
  | "oauth_scope"
  | "oauth_shield"
  | "oauth_token_label"
  | "oauth_token_placeholder"
  | "oauth_no_token_hint"
  | "oauth_deny"
  | "oauth_allow"
  | "oauth_expired"
  | "oauth_csrf_invalid"
  | "oauth_too_many_attempts"
  | "oauth_wrong_token"
  | "export_queued"
  | "export_mixing_audio"
  | "export_cancelled";

const MESSAGES: Record<SupportedLocale, Record<ServerMessageKey, string>> = {
  en: {
    project_not_found: "Project '{{id}}' not found.",
    validation_error: "Payload failed schema validation.",
    remote_auth_required:
      "Authentication required for remote tunnel access. Open the secure mobile link or enter your access code.",
    too_many_requests: "Too many requests. Please try again later.",
    mcp_disabled: "The MCP HTTP endpoint is disabled in Storia Studio Settings.",
    invalid_folder_path: "Invalid folder path.",
    update_up_to_date: "You already have the latest version installed.",
    update_up_to_date_stable: "You already have the latest stable version installed (v{{version}}).",
    update_up_to_date_nightly: "You already have the latest Nightly build installed ({{commit}}).",
    update_switch_to_nightly: "You will switch from Stable to the latest Nightly build ({{target}}).",
    update_switch_to_stable: "You will switch from Nightly to Stable v{{version}}.",
    update_newer_local_than_nightly:
      "Your current version (v{{current}}) is newer than the latest published Nightly build (v{{remote}}).",
    update_new_nightly_commit:
      "A new commit on master ({{remote}}) is available (current: {{current}}).",
    update_new_nightly_available: "New Nightly build available ({{remote}}).",
    update_new_nightly_published: "A newer Nightly build was published on {{publishedAt}}.",
    update_new_stable: "New stable version available: v{{remote}} (current: v{{current}}).",
    update_no_nightly_release: "No Nightly build has been published to GitHub Releases yet.",
    update_no_stable_release: "No Stable release has been published to GitHub Releases yet.",
    update_http_error: "GitHub Releases returned HTTP {{status}}.",
    update_no_package:
      "No compatible update package was found for your platform ({{platform}}) on channel {{channel}}.",
    update_download_failed: "Failed to download update package (HTTP {{status}}).",
    update_sha_failed:
      "SHA-256 verification failed (expected {{expected}}…, got {{actual}}…). Download cancelled for security.",
    oauth_title: "Authorize MCP connection · Storia Studio",
    oauth_heading: "Connect AI assistant",
    oauth_subtitle: "{{client}} requests MCP access to your local Storia Studio editor.",
    oauth_client: "Client",
    oauth_destination: "Redirect",
    oauth_scope: "Scope",
    oauth_shield:
      "Full control of projects, scenes, layers, subtitles, SVG, and export. Never grants access to your API keys or local secret vault.",
    oauth_token_label: "Storia Studio MCP Security Token",
    oauth_token_placeholder: "Paste your Bearer Token from Settings › Local Network (LAN)",
    oauth_no_token_hint: "Token verification is disabled; click Authorize to grant MCP access.",
    oauth_deny: "Deny",
    oauth_allow: "Authorize access",
    oauth_expired: "Authorization session expired. Restart the connection from your AI assistant.",
    oauth_csrf_invalid: "Invalid CSRF token. Reload and try again.",
    oauth_too_many_attempts:
      "Too many failed MCP security token attempts. Restart authorization from your AI assistant.",
    oauth_wrong_token:
      "Incorrect MCP security token. Copy it from Storia Studio › Settings › Local Network (LAN).",
    export_queued: "Queued…",
    export_mixing_audio: "Mixing and mastering audio (-16 LUFS)…",
    export_cancelled: "Cancelled by user",
  },
  es: {
    project_not_found: "Proyecto '{{id}}' no encontrado.",
    validation_error: "Los datos no pasaron la validación de esquema.",
    remote_auth_required:
      "Se requiere autenticación para el acceso por túnel remoto. Abre el enlace seguro para móvil o ingresa tu código de acceso.",
    too_many_requests: "Demasiadas peticiones. Inténtalo de nuevo más tarde.",
    mcp_disabled: "El endpoint MCP HTTP está desactivado en Configuración › Red Local (LAN).",
    invalid_folder_path: "Ruta de carpeta inválida.",
    update_up_to_date: "Ya tienes la versión más reciente instalada.",
    update_up_to_date_stable: "Ya tienes la versión estable más reciente instalada (v{{version}}).",
    update_up_to_date_nightly: "Ya tienes la compilación Nightly más reciente instalada ({{commit}}).",
    update_switch_to_nightly: "Cambiarás del canal Estable al último build Nightly ({{target}}).",
    update_switch_to_stable: "Cambiarás del canal Nightly a la versión estable v{{version}}.",
    update_newer_local_than_nightly:
      "Tu versión actual (v{{current}}) es más reciente que el último build Nightly publicado (v{{remote}}).",
    update_new_nightly_commit:
      "Hay un nuevo commit en master ({{remote}}) más reciente que tu instalación actual ({{current}}).",
    update_new_nightly_available: "Nueva compilación Nightly disponible ({{remote}}).",
    update_new_nightly_published: "Hay una compilación Nightly más reciente publicada el {{publishedAt}}.",
    update_new_stable: "Nueva versión estable disponible: v{{remote}} (actual: v{{current}}).",
    update_no_nightly_release: "Todavía no hay ninguna compilación Nightly publicada en GitHub Releases.",
    update_no_stable_release: "Todavía no hay ningún lanzamiento estable publicado en GitHub Releases.",
    update_http_error: "GitHub Releases devolvió HTTP {{status}}.",
    update_no_package:
      "No se encontró un paquete de actualización compatible para tu plataforma ({{platform}}) en el canal {{channel}}.",
    update_download_failed: "Error al descargar el paquete de actualización (HTTP {{status}}).",
    update_sha_failed:
      "Verificación SHA-256 fallida (esperado {{expected}}…, obtenido {{actual}}…). Descarga cancelada por seguridad.",
    oauth_title: "Autorizar conexión MCP · Storia Studio",
    oauth_heading: "Conectar asistente IA",
    oauth_subtitle: "{{client}} solicita acceso MCP a tu editor local Storia Studio.",
    oauth_client: "Cliente",
    oauth_destination: "Destino",
    oauth_scope: "Permiso",
    oauth_shield:
      "Control completo de proyectos, escenas, capas, subtítulos, SVG y exportación. Nunca incluye acceso a tus API Keys ni a la bóveda local.",
    oauth_token_label: "Token de seguridad MCP de Storia Studio",
    oauth_token_placeholder: "Pega tu Bearer Token desde Ajustes › Red Local (LAN)",
    oauth_no_token_hint: "La verificación por token está desactivada; pulsa Autorizar para conceder acceso MCP.",
    oauth_deny: "Denegar",
    oauth_allow: "Autorizar acceso",
    oauth_expired: "La sesión de autorización expiró. Vuelve a iniciar la conexión desde tu asistente IA.",
    oauth_csrf_invalid: "Token CSRF inválido. Recarga e inténtalo de nuevo.",
    oauth_too_many_attempts:
      "Demasiados intentos fallidos con el token de seguridad MCP. Reinicia la autorización desde tu asistente IA.",
    oauth_wrong_token:
      "Token de seguridad MCP incorrecto. Cópialo desde Storia Studio › Ajustes › Red Local (LAN).",
    export_queued: "En cola…",
    export_mixing_audio: "Mezclando y masterizando audio (-16 LUFS)…",
    export_cancelled: "Cancelado por el usuario",
  },
  pt: {
    project_not_found: "Projeto '{{id}}' não encontrado.",
    validation_error: "Os dados falharam na validação de esquema.",
    remote_auth_required:
      "Autenticação necessária para acesso via túnel remoto. Abra o link seguro para celular ou digite seu código de acesso.",
    too_many_requests: "Muitas solicitações. Tente novamente mais tarde.",
    mcp_disabled: "O endpoint MCP HTTP está desativado em Configurações › Rede Local (LAN).",
    invalid_folder_path: "Caminho de pasta inválido.",
    update_up_to_date: "Você já tem a versão mais recente instalada.",
    update_up_to_date_stable: "Você já tem a versão estável mais recente instalada (v{{version}}).",
    update_up_to_date_nightly: "Você já tem a compilação Nightly mais recente instalada ({{commit}}).",
    update_switch_to_nightly: "Você mudará do canal Estável para o último build Nightly ({{target}}).",
    update_switch_to_stable: "Você mudará do canal Nightly para a versão estável v{{version}}.",
    update_newer_local_than_nightly:
      "Sua versão atual (v{{current}}) é mais recente que o último build Nightly publicado (v{{remote}}).",
    update_new_nightly_commit:
      "Há um novo commit em master ({{remote}}) mais recente que sua instalação atual ({{current}}).",
    update_new_nightly_available: "Nova compilação Nightly disponível ({{remote}}).",
    update_new_nightly_published: "Há uma compilação Nightly mais recente publicada em {{publishedAt}}.",
    update_new_stable: "Nova versão estável disponível: v{{remote}} (atual: v{{current}}).",
    update_no_nightly_release: "Nenhuma compilação Nightly foi publicada no GitHub Releases ainda.",
    update_no_stable_release: "Nenhuma versão estável foi publicada no GitHub Releases ainda.",
    update_http_error: "GitHub Releases retornou HTTP {{status}}.",
    update_no_package:
      "Nenhum pacote de atualização compatível foi encontrado para sua plataforma ({{platform}}) no canal {{channel}}.",
    update_download_failed: "Erro ao baixar o pacote de atualização (HTTP {{status}}).",
    update_sha_failed:
      "Verificação SHA-256 falhou (esperado {{expected}}…, obtido {{actual}}…). Download cancelado por segurança.",
    oauth_title: "Autorizar conexão MCP · Storia Studio",
    oauth_heading: "Conectar assistente de IA",
    oauth_subtitle: "{{client}} solicita acesso MCP ao seu editor local Storia Studio.",
    oauth_client: "Cliente",
    oauth_destination: "Destino",
    oauth_scope: "Permissão",
    oauth_shield:
      "Controle completo de projetos, cenas, camadas, legendas, SVG e exportação. Nunca inclui acesso às suas API Keys nem ao cofre local.",
    oauth_token_label: "Token de segurança MCP do Storia Studio",
    oauth_token_placeholder: "Cole seu Bearer Token de Configurações › Rede Local (LAN)",
    oauth_no_token_hint: "A verificação por token está desativada; clique em Autorizar para conceder acesso MCP.",
    oauth_deny: "Recusar",
    oauth_allow: "Autorizar acesso",
    oauth_expired: "A sessão de autorização expirou. Reinicie a conexão no seu assistente de IA.",
    oauth_csrf_invalid: "Token CSRF inválido. Recarregue e tente novamente.",
    oauth_too_many_attempts:
      "Muitas tentativas inválidas do token de segurança MCP. Reinicie a autorização no seu assistente de IA.",
    oauth_wrong_token:
      "Token de segurança MCP incorreto. Copie-o em Storia Studio › Configurações › Rede Local (LAN).",
    export_queued: "Na fila…",
    export_mixing_audio: "Mixando e masterizando áudio (-16 LUFS)…",
    export_cancelled: "Cancelado pelo usuário",
  },
  fr: {
    project_not_found: "Projet '{{id}}' introuvable.",
    validation_error: "Les données n'ont pas passé la validation du schéma.",
    remote_auth_required:
      "Authentification requise pour l'accès via tunnel distant. Ouvrez le lien mobile sécurisé ou saisissez votre code d'accès.",
    too_many_requests: "Trop de requêtes. Veuillez réessayer plus tard.",
    mcp_disabled: "Le point de terminaison MCP HTTP est désactivé dans Paramètres › Réseau local (LAN).",
    invalid_folder_path: "Chemin de dossier invalide.",
    update_up_to_date: "Vous disposez déjà de la dernière version installée.",
    update_up_to_date_stable: "Vous disposez déjà de la dernière version stable installée (v{{version}}).",
    update_up_to_date_nightly: "Vous disposez déjà de la dernière build Nightly installée ({{commit}}).",
    update_switch_to_nightly: "Vous allez passer du canal Stable à la dernière build Nightly ({{target}}).",
    update_switch_to_stable: "Vous allez passer du canal Nightly à la version stable v{{version}}.",
    update_newer_local_than_nightly:
      "Votre version actuelle (v{{current}}) est plus récente que la dernière build Nightly publiée (v{{remote}}).",
    update_new_nightly_commit:
      "Un nouveau commit sur master ({{remote}}) est disponible (actuel : {{current}}).",
    update_new_nightly_available: "Nouvelle build Nightly disponible ({{remote}}).",
    update_new_nightly_published: "Une build Nightly plus récente a été publiée le {{publishedAt}}.",
    update_new_stable: "Nouvelle version stable disponible : v{{remote}} (actuelle : v{{current}}).",
    update_no_nightly_release: "Aucune build Nightly n'a encore été publiée sur GitHub Releases.",
    update_no_stable_release: "Aucune version stable n'a encore été publiée sur GitHub Releases.",
    update_http_error: "GitHub Releases a renvoyé HTTP {{status}}.",
    update_no_package:
      "Aucun paquet de mise à jour compatible n'a été trouvé pour votre plateforme ({{platform}}) sur le canal {{channel}}.",
    update_download_failed: "Échec du téléchargement de la mise à jour (HTTP {{status}}).",
    update_sha_failed:
      "Vérification SHA-256 échouée (attendu {{expected}}…, reçu {{actual}}…). Téléchargement annulé par sécurité.",
    oauth_title: "Autoriser la connexion MCP · Storia Studio",
    oauth_heading: "Connecter un assistant IA",
    oauth_subtitle: "{{client}} demande un accès MCP à votre éditeur local Storia Studio.",
    oauth_client: "Client",
    oauth_destination: "Destination",
    oauth_scope: "Portée",
    oauth_shield:
      "Contrôle complet des projets, scènes, calques, sous-titres, SVG et exportations. N'accorde jamais l'accès à vos clés API ni au coffre local.",
    oauth_token_label: "Jeton de sécurité MCP Storia Studio",
    oauth_token_placeholder: "Collez votre Bearer Token depuis Paramètres › Réseau local (LAN)",
    oauth_no_token_hint: "La vérification par jeton est désactivée ; cliquez sur Autoriser pour accorder l'accès MCP.",
    oauth_deny: "Refuser",
    oauth_allow: "Autoriser l'accès",
    oauth_expired: "La session d'autorisation a expiré. Relancez la connexion depuis votre assistant IA.",
    oauth_csrf_invalid: "Jeton CSRF invalide. Rechargez et réessayez.",
    oauth_too_many_attempts:
      "Trop de tentatives échouées avec le jeton de sécurité MCP. Relancez l'autorisation depuis votre assistant IA.",
    oauth_wrong_token:
      "Jeton de sécurité MCP incorrect. Copiez-le depuis Storia Studio › Paramètres › Réseau local (LAN).",
    export_queued: "En file d'attente…",
    export_mixing_audio: "Mixage et mastering audio (-16 LUFS)…",
    export_cancelled: "Annulé par l'utilisateur",
  },
};

export function tServer(
  locale: SupportedLocale,
  key: ServerMessageKey,
  params?: Record<string, string | number>,
): string {
  const dict = MESSAGES[locale] ?? MESSAGES.en;
  let template = dict[key] ?? MESSAGES.en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      template = template.replaceAll(`{{${k}}}`, String(v));
    }
  }
  return template;
}
