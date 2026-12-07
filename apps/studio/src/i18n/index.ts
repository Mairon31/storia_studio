import i18n from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import { en } from "./locales/en";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { pt } from "./locales/pt";
import { uiEn } from "./locales/ui.en";
import { uiEs } from "./locales/ui.es";
import { uiFr } from "./locales/ui.fr";
import { uiPt } from "./locales/ui.pt";
import {
  DEFAULT_LOCALE,
  LANGUAGE_STORAGE_KEY,
  normalizeLocale,
  SUPPORTED_LOCALES,
  SupportedLocale,
} from "./types";

export { DEFAULT_LOCALE, LANGUAGE_STORAGE_KEY, normalizeLocale, SUPPORTED_LOCALES };
export type { SupportedLocale };

type TauriGlobal = {
  core?: {
    invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
  };
};

function detectInitialLocale(): SupportedLocale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved) return normalizeLocale(saved, DEFAULT_LOCALE);
  } catch {
    // ignore storage errors
  }
  if (typeof navigator !== "undefined") {
    const navLang = navigator.language || navigator.languages?.[0];
    if (navLang) return normalizeLocale(navLang, DEFAULT_LOCALE);
  }
  return DEFAULT_LOCALE;
}

const initialLocale = detectInitialLocale();

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en, ui: uiEn },
    es: { translation: es, ui: uiEs },
    pt: { translation: pt, ui: uiPt },
    fr: { translation: fr, ui: uiFr },
  },
  ns: ["translation", "ui"],
  defaultNS: "translation",
  lng: initialLocale,
  fallbackLng: DEFAULT_LOCALE,
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
});

/**
 * Translates a UI source string via the `ui` i18next namespace (supporting all 4 locales:
 * en, es, pt, fr) without mutating unknown/user-authored strings.
 */
export function tx(value: string, vars?: Record<string, unknown>): string;
export function tx(value: string | null | undefined, vars?: Record<string, unknown>): string;
export function tx<T>(value: T): T;
export function tx(value: unknown, vars?: Record<string, unknown>): unknown {
  if (typeof value !== "string" || !value) return value ?? "";
  const normalized = value.replace(/\s+/g, " ").trim();
  if (!normalized) return value;
  const cleanVars = vars
    ? Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, v ?? ""]))
    : undefined;
  const hit = i18n.t(normalized, {
    ns: "ui",
    keySeparator: false,
    nsSeparator: false,
    defaultValue: "",
    ...(cleanVars ?? {}),
  });
  if (hit) return hit;
  if (cleanVars) {
    return value.replace(/\{\{(\w+)\}\}/g, (_m, k: string) =>
      cleanVars[k] !== undefined ? String(cleanVars[k]) : `{{${k}}}`,
    );
  }
  return value;
}

/**
 * Subscribes a React component to i18next language changes so every `tx(...)` call
 * re-renders immediately when switching between English, Spanish, Portuguese, and French.
 */
export function useUiText() {
  const { t, i18n: inst } = useTranslation(["translation", "ui"]);
  return { t, tx, i18n: inst, language: inst.resolvedLanguage || inst.language };
}

if (typeof document !== "undefined") {
  document.documentElement.lang = initialLocale;
}

export function getCurrentLocale(): SupportedLocale {
  return normalizeLocale(i18n.resolvedLanguage || i18n.language, DEFAULT_LOCALE);
}

const BCP47_BY_LOCALE: Record<SupportedLocale, string> = {
  en: "en-US",
  es: "es-ES",
  pt: "pt-BR",
  fr: "fr-FR",
};

export function getLocaleBcp47(locale: SupportedLocale = getCurrentLocale()): string {
  return BCP47_BY_LOCALE[locale] ?? "en-US";
}

/**
 * Updates language across React (`i18next`), `localStorage`, `<html lang>`,
 * the local Storia Studio server (`/api/i18n/language`), and the Tauri Desktop tray menu.
 */
export async function setStudioLanguage(
  lang: SupportedLocale,
  opts: { syncServer?: boolean; syncDesktop?: boolean } = {},
): Promise<SupportedLocale> {
  const normalized = normalizeLocale(lang, DEFAULT_LOCALE);
  await i18n.changeLanguage(normalized);

  if (typeof document !== "undefined") {
    document.documentElement.lang = normalized;
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
    } catch {
      // ignore storage errors
    }
  }

  if (opts.syncDesktop !== false && typeof window !== "undefined") {
    const invoke = (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__?.core?.invoke;
    if (invoke) {
      void invoke("set_desktop_language", { language: normalized }).catch(() => {});
    }
  }

  if (opts.syncServer !== false && typeof fetch === "function") {
    void fetch("/api/i18n/language", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-Storia-Lang": normalized,
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({ language: normalized }),
    }).catch(() => {});
  }

  return normalized;
}

/**
 * On startup, if the user has not explicitly saved a language in browser localStorage,
 * hydrate the preferred language from the local server / desktop bootstrap config.
 */
export async function syncLanguageFromServer(): Promise<SupportedLocale> {
  if (typeof window === "undefined") return getCurrentLocale();
  try {
    const hasLocal = Boolean(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
    if (hasLocal) {
      // Keep desktop tray & server aligned with saved local choice
      const cur = getCurrentLocale();
      const invoke = (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__?.core?.invoke;
      if (invoke) {
        void invoke("set_desktop_language", { language: cur }).catch(() => {});
      }
      return cur;
    }
    const res = await fetch("/api/i18n", {
      credentials: "same-origin",
      headers: { "ngrok-skip-browser-warning": "true" },
    });
    if (res.ok) {
      const data = (await res.json()) as { language?: string };
      if (data.language) {
        return await setStudioLanguage(normalizeLocale(data.language), {
          syncServer: false,
          syncDesktop: true,
        });
      }
    }
  } catch {
    // ignore offline startup
  }
  return getCurrentLocale();
}

export default i18n;
