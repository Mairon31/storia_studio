import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Bot, CheckCircle2, Loader2, RotateCcw, X, XCircle } from "lucide-react";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

/**
 * Discreet live HUD displayed whenever an MCP AI Agent (Claude Code, Codex, Gemini, ChatGPT, Antigravity)
 * edits the active project in real time, providing a 1-click "Revertir último turno de la IA" control.
 */
export const AiAgentHud: React.FC = () => {
  useUiText();
  const { t } = useTranslation();
  const aiActivity = useStudioStore((s) => s.aiActivity);
  const setAiActivity = useStudioStore((s) => s.setAiActivity);
  const revertLastAiTurn = useStudioStore((s) => s.revertLastAiTurn);
  const [reverting, setReverting] = useState(false);

  // Auto-hide completed non-error banners gently after 18s (user can still revert from Command Palette / History)
  useEffect(() => {
    if (!aiActivity || aiActivity.status === "running") return;
    const t = window.setTimeout(() => {
      setAiActivity(null);
    }, 18_000);
    return () => window.clearTimeout(t);
  }, [aiActivity, setAiActivity]);

  if (!aiActivity) return null;

  const isRunning = aiActivity.status === "running";
  const isError = aiActivity.status === "error";

  const handleRevert = async () => {
    setReverting(true);
    try {
      await revertLastAiTurn();
    } finally {
      setReverting(false);
    }
  };

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[96] max-w-[min(560px,calc(100vw-24px))] rounded-2xl px-3.5 py-2 shadow-2xl flex items-center gap-3"
      style={{
        background: "var(--glass-surface-elevated)",
        border: `1.5px solid ${
          isError
            ? "rgba(255,100,112,0.5)"
            : isRunning
              ? "rgba(247,200,214,0.55)"
              : "rgba(76,230,200,0.48)"
        }`,
        backdropFilter: "blur(16px)",
      }}
    >
      <div
        className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0"
        style={{
          background: isError
            ? "rgba(255,100,112,0.16)"
            : isRunning
              ? "rgba(247,200,214,0.18)"
              : "rgba(76,230,200,0.16)",
          color: isError
            ? "#fda4af"
            : isRunning
              ? "var(--accent-primary)"
              : "var(--accent-teal)",
        }}
      >
        {isRunning ? (
          <Loader2 size={14} className="animate-spin" />
        ) : isError ? (
          <XCircle size={14} />
        ) : (
          <CheckCircle2 size={14} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold flex items-center gap-1.5">
          <Bot size={11} style={{ color: "var(--accent-primary)" }} />
          <span>{t("aiHud.aiEditing")}</span>
          {aiActivity.toolName && (
            <span
              className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded"
              style={{ background: "rgba(255,255,255,0.08)", color: "var(--text-secondary)" }}
            >
              {aiActivity.toolName}
            </span>
          )}
        </div>
        <div className="text-[11px] truncate" style={{ color: "var(--text-secondary)" }}>
          {aiActivity.summary}
        </div>
      </div>

      {!isRunning && aiActivity.snapshotId && (
        <button
          type="button"
          disabled={reverting}
          onClick={() => void handleRevert()}
          className="studio-btn !py-1 !px-2.5 !text-[10.5px] shrink-0"
          style={{
            borderColor: "rgba(247,200,214,0.45)",
            color: "var(--accent-primary)",
          }}
          title={tx("Deshacer completamente el último turno aplicado por el agente IA")}
        >
          {reverting ? <Loader2 size={11} className="animate-spin" /> : <RotateCcw size={11} />}
          {t("aiHud.revertLast")}
        </button>
      )}

      <button
        type="button"
        onClick={() => setAiActivity(null)}
        className="p-1 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
        style={{ color: "var(--text-muted)" }}
        title={t("aiHud.dismiss")}
      >
        <X size={13} />
      </button>
    </div>
  );
};
