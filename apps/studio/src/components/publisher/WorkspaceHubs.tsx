import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Check,
  Cloud,
  Copy,
  Palette,
  Search,
  Sparkles,
  Terminal,
  Users,
  Wrench,
} from "lucide-react";
import { usePublisherStore } from "../../store/usePublisherStore";
import { useStudioStore } from "../../store/useStudioStore";
import { ConnectivitySettingsPanel } from "../ConnectivitySettingsPanel";
import { AssetsGalleryView } from "./AssetsGalleryView";
import { tx, useUiText } from "../../i18n";

export const AssetsWorkspaceHub: React.FC = () => {
  return <AssetsGalleryView />;
};

type McpToolCategory = "all" | "director" | "editor" | "tts" | "publisher";

interface McpToolCatalogEntry {
  name: string;
  category: Exclude<McpToolCategory, "all">;
  desc: string;
}

const MCP_TOOL_DIRECTORY: McpToolCatalogEntry[] = [
  // Director & 107 Visual Art Skills
  { name: "list_animation_styles", category: "director", desc: "Browse all 107 visual art skills (9 Flagship Storia + 98 Lemo-Opuscar) with compact mode" },
  { name: "get_style_direction_guide", category: "director", desc: "Read the complete SKILL.md / STYLE.md direction guide before authoring scenes" },
  { name: "direct_and_assemble_video", category: "director", desc: "Assemble a complete multi-scene video atomically with optional casting (cast: [])" },
  { name: "edit_audit_and_render", category: "director", desc: "Combine edits, style switch, visual audit, contact-sheet capture, and MP4 export in 1 call" },
  { name: "audit_project", category: "director", desc: "Detect overlap, safe-zone, camera parallax title shift, prop repetition, and flat framing" },
  { name: "capture_frame", category: "director", desc: "Render a real WebGL2 frame PNG at any timestamp for visual inspection" },
  // Editor, SVG & Media
  { name: "get_project", category: "editor", desc: "Inspect project state (supports summaryOnly=true and sceneIds projection)" },
  { name: "create_svg_asset", category: "editor", desc: "Author original, multi-plane, sanitized SVG art integrated into the scene atmosphere" },
  { name: "patch_project", category: "editor", desc: "Apply atomic scene, layer, keyframe, and subtitle mutations with auto-rollback snapshot" },
  { name: "list_creative_catalogs", category: "editor", desc: "Inspect 39 subtitle presets, 48 transitions, 66 timed effects, and 25 data-viz shapes" },
  { name: "start_export", category: "editor", desc: "Trigger 1:1 headless Chromium → FFmpeg export with GPU acceleration and -16 LUFS audio" },
  // TTS & Audio
  { name: "list_tts_providers", category: "tts", desc: "Inspect readiness across all 12 TTS engines (Edge-TTS, Gemini, Piper, Kokoro, HF Hub)" },
  { name: "inspect_tts_hub", category: "tts", desc: "Check GPU/VRAM compatibility scores, installed Hugging Face models, and Python runtimes" },
  { name: "generate_tts_voice", category: "tts", desc: "Synthesize 48 kHz WAV narration with optional Whisper word-level subtitle sync" },
  { name: "recommend_style_audio", category: "tts", desc: "Find mood-matched CC0/CC-BY background music (auto-ducked) and transition SFX" },
  // Auto Publisher (9)
  { name: "publish_video", category: "publisher", desc: "Publish a completed project immediately to connected social accounts" },
  { name: "schedule_video", category: "publisher", desc: "Schedule a project on the Content Calendar or via Smart Scheduler" },
  { name: "cancel_publication", category: "publisher", desc: "Cancel pending/scheduled jobs before publication" },
  { name: "connect_platform", category: "publisher", desc: "Initiate Zero-Trust OAuth 2.0 connection for any supported platform" },
  { name: "disconnect_platform", category: "publisher", desc: "Unlink an account and wipe AES-256-GCM credentials" },
  { name: "generate_metadata", category: "publisher", desc: "Generate tailored titles, captions, hashtags & CTAs in 5 tones × 6 languages" },
  { name: "get_analytics", category: "publisher", desc: "Fetch Views, Retention, CTR, Engagement Rate & top-performing videos" },
  { name: "get_queue", category: "publisher", desc: "Inspect live queue jobs, retries, rate limits & connected accounts" },
  { name: "create_campaign", category: "publisher", desc: "Build automated multi-day campaigns with anti-duplicate rules" },
];

const TOOL_CATEGORY_TABS: { id: McpToolCategory; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "director", label: "Director IA" },
  { id: "editor", label: "Editor / SVG" },
  { id: "tts", label: "Voz y Audio" },
  { id: "publisher", label: "Publisher (9)" },
];

export const AiHubView: React.FC = () => {
  useUiText();
  const project = useStudioStore((s) => s.project);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);
  const accounts = usePublisherStore((s) => s.accounts);
  const queueJobs = usePublisherStore((s) => s.queueJobs);

  const [rightTab, setRightTab] = useState<"tools" | "prompts">("tools");
  const [toolCat, setToolCat] = useState<McpToolCategory>("all");
  const [toolQuery, setToolQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeJobsCount = useMemo(
    () => queueJobs.filter((j) => ["pending", "scheduled", "publishing", "retrying"].includes(j.state)).length,
    [queueJobs],
  );
  const healthyAccountsCount = useMemo(
    () => accounts.filter((a) => a.status === "connected").length,
    [accounts],
  );

  const filteredTools = useMemo(() => {
    const q = toolQuery.trim().toLowerCase();
    return MCP_TOOL_DIRECTORY.filter((tool) => {
      if (toolCat !== "all" && tool.category !== toolCat) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.desc.toLowerCase().includes(q) ||
        tx(tool.desc).toLowerCase().includes(q)
      );
    });
  }, [toolCat, toolQuery]);

  const masterPrompts = useMemo(() => {
    const activeStyle = project.animationStyle || "storia_editorial";
    return [
      {
        id: "direct-video",
        title: "Crear video completo con Skill visual",
        tag: activeStyle,
        body: `In Storia Studio MCP:\n1. Call get_style_direction_guide({ styleId: "${activeStyle}" }) first and follow its complete craft rules.\n2. Assemble a 9:16 1080p 30fps video using direct_and_assemble_video (use cast: [] when diagrams or environments fit better than a standing host).\n3. Craft original multi-plane SVGs via create_svg_asset instead of reusing generic stock props.\n4. Add Edge-TTS voiceover, synced karaoke subtitles inside safe zones, and auto-ducked background music.\n5. Run audit_project and preview_video_frames(contactSheet: true) to verify framing, contrast, and zero clipped text.`,
      },
      {
        id: "audit-polish",
        title: "Auditoría visual y pulido del proyecto activo",
        tag: project.name,
        body: `Inspect project "${project.name}" (${project.id}) with get_project({ summaryOnly: true }) and run audit_project.\nFix any text_shifted_by_camera_parallax, safe-zone overlap, repetitive_procedural_prop, solo_host_monotony, or flat_framing_variety warnings using edit_audit_and_render, and attach a contact sheet PNG comparing opening, midpoint, and closing frames.`,
      },
      {
        id: "publish-campaign",
        title: "Metadatos IA y programación multired",
        tag: "Auto Publisher",
        body: `Call get_queue to verify connected social accounts.\nFor project "${project.name}" (${project.id}), generate platform-tailored metadata via generate_metadata (hooks, captions, hashtags, CTAs) and propose optimal publication slots with schedule_video using Smart Scheduler (wait for my confirmation before firing publish_video immediately).`,
      },
    ];
  }, [project.id, project.name, project.animationStyle]);

  const handleCopy = (id: string, text: string, notice: string) => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setBusyNotice(notice);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === id ? null : cur));
      setBusyNotice(null);
    }, 1800);
  };

  return (
    <main className="studio-workspace-container flex flex-col gap-6">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="studio-eyebrow flex items-center gap-1.5">
            <Bot size={11} style={{ color: "var(--accent-primary)" }} />
            Model Context Protocol · 2025-11-25
          </span>
          <h1 className="text-[26px] font-semibold tracking-[-0.025em] leading-[1.15]">
            {tx("AI Automation & MCP Control Center")}
          </h1>
          <p className="text-[12.5px] leading-relaxed max-w-[64ch]" style={{ color: "var(--text-muted)" }}>
            {tx("Connect Claude, ChatGPT, Codex, OpenCode, Cursor, or Google Antigravity to direct videos AND automate multi-platform publishing via MCP.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="studio-btn !px-3 !py-1.5 !text-[11.5px]"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => setActiveView("styles")}
          >
            <Palette size={12} style={{ color: "var(--accent-primary)" }} />
            {tx("Explorar 107 estilos")}
            <ArrowUpRight size={11} className="opacity-60" />
          </button>
          <button
            type="button"
            className="studio-btn !px-3 !py-1.5 !text-[11.5px]"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => setActiveView("accounts")}
          >
            <Users size={12} style={{ color: "var(--accent-teal)" }} />
            {tx("Open Accounts")}
          </button>
          <button
            type="button"
            className="studio-btn studio-btn-accent !px-3.5 !py-1.5 !text-[11.5px]"
            onClick={() => setSettingsModalOpen(true, "remote")}
          >
            <Cloud size={12} />
            {tx("Configurar túnel HTTPS")}
          </button>
        </div>
      </section>

      {/* Telemetry Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="studio-kpi-card flex flex-col gap-1">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("Herramientas MCP")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">90</div>
          <span className="text-[10px] font-mono-code" style={{ color: "var(--text-muted)" }}>stdio · Streamable HTTP /mcp</span>
        </div>
        <div className="studio-kpi-card flex flex-col gap-1">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("Skills de arte visual")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">107</div>
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>{tx("9 Insignia + 98 Lemo-Opuscar")}</span>
        </div>
        <div className="studio-kpi-card flex flex-col gap-1">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("Cuentas activas")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight" style={{ color: healthyAccountsCount > 0 ? "#6ee7b7" : "var(--text-primary)" }}>
            {healthyAccountsCount}
            <span className="text-[12px] font-normal" style={{ color: "var(--text-muted)" }}>/{accounts.length}</span>
          </div>
          <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>{tx("Auto-renovación OAuth 2.0")}</span>
        </div>
        <div className="studio-kpi-card flex flex-col gap-1">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("Publicaciones en cola")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">{activeJobsCount}</div>
          <span className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>
            {tx("Proyecto activo:")} {project.name}
          </span>
        </div>
      </section>

      {/* Main Split Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <section className="lg:col-span-7 studio-panel p-5">
          <ConnectivitySettingsPanel view="mcp" />
        </section>

        <aside className="lg:col-span-5 studio-panel p-5 flex flex-col gap-3.5">
          {/* Segmented switcher: Tools directory vs Ready prompts */}
          <div
            className="grid grid-cols-2 p-1 rounded-xl gap-1"
            style={{ background: "rgba(0,0,0,0.22)", border: "1px solid var(--border-subtle)" }}
          >
            <button
              type="button"
              onClick={() => setRightTab("tools")}
              className="py-1.5 px-2.5 rounded-lg text-[11.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              style={{
                background: rightTab === "tools" ? "var(--glass-active)" : "transparent",
                color: rightTab === "tools" ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              <Wrench size={12} />
              {tx("Directorio clave")}
            </button>
            <button
              type="button"
              onClick={() => setRightTab("prompts")}
              className="py-1.5 px-2.5 rounded-lg text-[11.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              style={{
                background: rightTab === "prompts" ? "var(--glass-active)" : "transparent",
                color: rightTab === "prompts" ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              <Sparkles size={12} />
              {tx("Prompts listos")}
            </button>
          </div>

          {rightTab === "tools" ? (
            <>
              <div className="relative">
                <Search
                  size={12}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="text"
                  className="studio-input w-full !pl-8 !py-1.5 !text-[11px]"
                  placeholder={tx("Buscar herramienta MCP… (ej. audit, svg, publish)")}
                  value={toolQuery}
                  onChange={(e) => setToolQuery(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {TOOL_CATEGORY_TABS.map((t) => {
                  const active = toolCat === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setToolCat(t.id)}
                      className="px-2 py-0.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors"
                      style={{
                        background: active ? "var(--accent-primary)" : "var(--glass-hover)",
                        color: active ? "var(--accent-ink)" : "var(--text-secondary)",
                      }}
                    >
                      {tx(t.label)}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-1.5 max-h-[540px] overflow-y-auto pr-0.5">
                {filteredTools.length === 0 ? (
                  <div className="py-8 text-center text-[11.5px]" style={{ color: "var(--text-muted)" }}>
                    {tx("No hay herramientas que coincidan con tu búsqueda.")}
                  </div>
                ) : (
                  filteredTools.map((tool) => {
                    const isCopied = copiedId === tool.name;
                    return (
                      <button
                        key={tool.name}
                        type="button"
                        onClick={() =>
                          handleCopy(
                            tool.name,
                            tool.name,
                            tx("Copiado: {{v0}}", { v0: tool.name }),
                          )
                        }
                        className="group rounded-xl px-3 py-2.5 text-left cursor-pointer transition-all hover:border-white/20"
                        style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-code text-[11px] font-medium flex items-center gap-1.5" style={{ color: "var(--accent-primary)" }}>
                            <Terminal size={10} className="opacity-70 shrink-0" />
                            {tool.name}
                          </span>
                          <span className="text-[9.5px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                            {isCopied ? <Check size={10} className="text-emerald-300" /> : <Copy size={10} />}
                          </span>
                        </div>
                        <div className="text-[11px] mt-0.5 leading-snug" style={{ color: "var(--text-muted)" }}>
                          {tx(tool.desc)}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2.5 max-h-[600px] overflow-y-auto pr-0.5">
              <p className="text-[11px] leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {tx("Copia cualquiera de estos prompts en tu cliente MCP conectado. Usan automáticamente tu proyecto y estilo activo.")}
              </p>
              {masterPrompts.map((p) => {
                const isCopied = copiedId === p.id;
                return (
                  <article
                    key={p.id}
                    className="rounded-xl p-3 flex flex-col gap-2"
                    style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold truncate">{tx(p.title)}</div>
                        <span className="text-[9.5px] font-mono-code" style={{ color: "var(--accent-teal)" }}>
                          {p.tag}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            p.id,
                            p.body,
                            tx("Prompt copiado al portapapeles."),
                          )
                        }
                        className="studio-btn !py-1 !px-2 !text-[10px] shrink-0"
                      >
                        {isCopied ? <Check size={10} className="text-emerald-300" /> : <Copy size={10} />}
                        {isCopied ? tx("Copiado") : tx("Copiar")}
                      </button>
                    </div>
                    <pre
                      className="text-[10px] font-mono-code whitespace-pre-wrap leading-relaxed rounded-lg p-2.5 m-0"
                      style={{ background: "rgba(0,0,0,0.26)", color: "var(--text-secondary)", border: "1px solid var(--border-subtle)" }}
                    >
                      {p.body}
                    </pre>
                  </article>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
};
