import React from "react";
import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getCurrentLocale, setStudioLanguage, SUPPORTED_LOCALES, SupportedLocale, tx, useUiText } from "../i18n";

export interface LanguageSwitcherProps {
  compact?: boolean;
  onChanged?: (lang: SupportedLocale) => void;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact = true, onChanged }) => {
  useUiText();
  const { t, i18n } = useTranslation();
  const current = getCurrentLocale();
  // Read i18n.language so component always re-renders on language change
  void i18n.language;

  const handleChange = async (next: SupportedLocale) => {
    const applied = await setStudioLanguage(next);
    onChanged?.(applied);
  };

  if (compact) {
    return (
      <label
        className="studio-btn !px-1.5 !py-1 !text-[10.5px] shrink-0 flex items-center gap-1 cursor-pointer"
        title={t("topbar.changeLanguage")}
      >
        <Globe size={12} className="shrink-0" style={{ color: "var(--text-secondary)" }} />
        <select
          aria-label={t("topbar.changeLanguage")}
          className="bg-transparent outline-none font-semibold text-[10.5px] cursor-pointer"
          style={{ color: "var(--text-primary)" }}
          value={current}
          onChange={(e) => void handleChange(e.target.value as SupportedLocale)}
        >
          {SUPPORTED_LOCALES.map((loc) => (
            <option
              key={loc.code}
              value={loc.code}
              style={{ background: "#14161c", color: "#f3f4f6" }}
            >
              {tx(loc.shortLabel)} · {loc.nativeName}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {SUPPORTED_LOCALES.map((loc) => {
        const active = current === loc.code;
        return (
          <button
            key={loc.code}
            type="button"
            onClick={() => void handleChange(loc.code)}
            className="rounded-xl px-3 py-2 text-left transition-all cursor-pointer flex items-center justify-between gap-2"
            style={{
              background: active ? "var(--glass-active)" : "var(--glass-hover)",
              border: `1.5px solid ${active ? "var(--accent-primary)" : "var(--border-subtle)"}`,
            }}
          >
            <div>
              <div className="text-[12px] font-bold">{loc.nativeName}</div>
              <div className="text-[10px] font-mono-code" style={{ color: "var(--text-muted)" }}>
                {tx(loc.shortLabel)}
              </div>
            </div>
            {active && (
              <span
                className="text-[9px] font-mono-code px-1.5 py-0.5 rounded-full"
                style={{ background: "var(--accent-primary)", color: "var(--accent-ink)" }}
              >
                {t("common.active")}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
