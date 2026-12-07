export type SupportedLocale = "en" | "es" | "pt" | "fr";

export interface LocaleOption {
  code: SupportedLocale;
  shortLabel: string;
  nativeName: string;
  englishName: string;
}

export const SUPPORTED_LOCALES: readonly LocaleOption[] = [
  { code: "en", shortLabel: "EN", nativeName: "English", englishName: "English" },
  { code: "es", shortLabel: "ES", nativeName: "Español", englishName: "Spanish" },
  { code: "pt", shortLabel: "PT", nativeName: "Português", englishName: "Portuguese" },
  { code: "fr", shortLabel: "FR", nativeName: "Français", englishName: "French" },
] as const;

export const DEFAULT_LOCALE: SupportedLocale = "en";
export const LANGUAGE_STORAGE_KEY = "storia_studio_lang_v1";

export function normalizeLocale(
  raw?: string | null,
  fallback: SupportedLocale = DEFAULT_LOCALE,
): SupportedLocale {
  if (!raw || typeof raw !== "string") return fallback;
  const primary = raw.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  if (primary === "en" || primary === "es" || primary === "pt" || primary === "fr") {
    return primary;
  }
  return fallback;
}
