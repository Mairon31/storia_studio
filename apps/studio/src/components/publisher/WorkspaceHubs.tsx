import React, { useEffect, useState } from "react";
import { Clapperboard, Film, Plus, Sparkles, Trash2 } from "lucide-react";
import { BitratePreset, SocialAspectRatio } from "@storia/schema";
import { publisherApi } from "../../lib/publisherApi";
import { usePublisherStore } from "../../store/usePublisherStore";
import { useStudioStore } from "../../store/useStudioStore";
import { ConnectivitySettingsPanel } from "../ConnectivitySettingsPanel";
import { tx, useUiText } from "../../i18n";

export const AssetsWorkspaceHub: React.FC = () => {
  useUiText();
  const project = useStudioStore((s) => s.project);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const setActiveLeftTab = useStudioStore((s) => s.setActiveLeftTab);
  const setBrandKitsModalOpen = useStudioStore((s) => s.setBrandKitsModalOpen);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const exportTemplates = usePublisherStore((s) => s.exportTemplates);
  const refreshAll = usePublisherStore((s) => s.refreshAll);

  const [tplName, setTplName] = useState("");
  const [aspect, setAspect] = useState<SocialAspectRatio>("9:16");
  const [resPreset, setResPreset] = useState<"1080" | "1440" | "2160">("1080");
  const [bitratePreset, setBitratePreset] = useState<BitratePreset>("standard");
  const [fps, setFps] = useState<24 | 30 | 60>(30);

  useEffect(() => {
    void refreshAll().catch(() => {});
  }, [refreshAll]);

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    const dims: Record<SocialAspectRatio, Record<"1080" | "1440" | "2160", [number, number]>> = {
      "9:16": { "1080": [1080, 1920], "1440": [1440, 2560], "2160": [2160, 3840] },
      "16:9": { "1080": [1920, 1080], "1440": [2560, 1440], "2160": [3840, 2160] },
      "1:1": { "1080": [1080, 1080], "1440": [1440, 1440], "2160": [2160, 2160] },
      "4:5": { "1080": [1080, 1350], "1440": [1440, 1800], "2160": [2160, 2700] },
    };
    const [width, height] = dims[aspect][resPreset];
    await publisherApi.saveExportTemplate({
      name: tplName.trim(),
      aspectRatio: aspect,
      width,
      height,
      fps,
      bitratePreset,
    });
    setTplName("");
    await refreshAll();
    setBusyNotice(tx("Saved FFmpeg export template ({{v0}}x{{v1}} · {{v2}}).", { v0: width, v1: height, v2: bitratePreset }));
    window.setTimeout(() => setBusyNotice(null), 2600);
  };

  return (
    <div className="studio-workspace-container flex flex-col gap-6 sm:gap-7">
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight leading-tight">
            {tx("Assets, Brand Kits & FFmpeg Export Templates")}
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--text-muted)" }}>
            {tx("Manage reusable 9:16 Shorts/Reels/TikTok FFmpeg templates, Brand Kits, and project media libraries.")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="studio-btn !px-3.5 !py-2 !text-[12px]"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => setBrandKitsModalOpen(true)}
          >
            <Sparkles size={13} /> {tx("Open Brand Kits")}
          </button>
          <button
            type="button"
            className="studio-btn studio-btn-accent !px-4 !py-2 !text-[12px]"
            onClick={() => {
              setActiveLeftTab("assets");
              setActiveView("editor");
            }}
          >
            <Clapperboard size={13} /> {tx("Open Project Assets (")}{project.assets.length})
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <form onSubmit={(e) => void handleCreateTemplate(e)} className="lg:col-span-4 studio-panel p-5 flex flex-col gap-3">
          <h2 className="text-[13px] font-semibold flex items-center gap-2">
            <Film size={14} style={{ color: "var(--text-secondary)" }} /> {tx("New FFmpeg Export Template")}
          </h2>
          <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
            {tx("Template Name")}{" "}<input
              className="studio-input"
              placeholder={tx("TikTok 4K 60fps Master")}
              value={tplName}
              onChange={(e) => setTplName(e.target.value)}
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              {tx("Aspect Ratio")}{" "}<select className="studio-input" value={aspect} onChange={(e) => setAspect(e.target.value as SocialAspectRatio)}>
                <option value="9:16" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("9:16 Vertical")}</option>
                <option value="16:9" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("16:9 Widescreen")}</option>
                <option value="1:1" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("1:1 Square")}</option>
                <option value="4:5" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("4:5 Portrait")}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              {tx("Resolution")}{" "}<select className="studio-input" value={resPreset} onChange={(e) => setResPreset(e.target.value as "1080" | "1440" | "2160")}>
                <option value="1080" style={{ background: "#14161c", color: "#f3f4f6" }}>1080p (1080×1920)</option>
                <option value="1440" style={{ background: "#14161c", color: "#f3f4f6" }}>2K (1440×2560)</option>
                <option value="2160" style={{ background: "#14161c", color: "#f3f4f6" }}>4K (2160×3840)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              {tx("Bitrate Preset")}{" "}<select className="studio-input" value={bitratePreset} onChange={(e) => setBitratePreset(e.target.value as BitratePreset)}>
                <option value="low" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Low")}</option>
                <option value="standard" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("Standard")}</option>
                <option value="high" style={{ background: "#14161c", color: "#f3f4f6" }}>{tx("High")}</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              FPS
              <select className="studio-input" value={fps} onChange={(e) => setFps(Number(e.target.value) as 24 | 30 | 60)}>
                <option value={24} style={{ background: "#14161c", color: "#f3f4f6" }}>24 fps</option>
                <option value={30} style={{ background: "#14161c", color: "#f3f4f6" }}>30 fps</option>
                <option value={60} style={{ background: "#14161c", color: "#f3f4f6" }}>60 fps</option>
              </select>
            </label>
          </div>
          <button type="submit" className="studio-btn studio-btn-accent mt-1">
            <Plus size={13} /> {tx("Save Export Template")}{" "}</button>
        </form>

        <div className="lg:col-span-8 studio-panel p-5 flex flex-col gap-3">
          <h2 className="text-[13px] font-semibold">{tx("Reusable Social Export Templates (")}{exportTemplates.length})</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {exportTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-xl p-3.5 flex items-center justify-between gap-2 transition-colors hover:bg-white/[0.04]"
                style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium truncate">{tx(tpl.name)}</div>
                  <div className="text-[10.5px] font-mono-code tabular-nums mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {tpl.aspectRatio} · {tpl.width}×{tpl.height} · {tpl.fps}{tx("fps ·")}{" "}{tpl.videoBitrateKbps} {tx("kbps ·")}{" "}{tpl.loudnessLufs} LUFS
                  </div>
                </div>
                {!tpl.isDefault && (
                  <button
                    type="button"
                    className="studio-btn !p-1"
                    style={{ color: "#f87171" }}
                    onClick={() => void publisherApi.deleteExportTemplate(tpl.id).then(() => refreshAll())}
                  >
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AiHubView: React.FC = () => {
  useUiText();
  const mcpPublisherTools = [
    { name: "publish_video", desc: "Publish a completed project immediately to connected social accounts" },
    { name: "schedule_video", desc: "Schedule a project on the Content Calendar or via Smart Scheduler" },
    { name: "cancel_publication", desc: "Cancel pending/scheduled jobs before publication" },
    { name: "connect_platform", desc: "Initiate Zero-Trust OAuth 2.0 connection for any supported platform" },
    { name: "disconnect_platform", desc: "Unlink an account and wipe AES-256-GCM credentials" },
    { name: "generate_metadata", desc: "Generate tailored titles, captions, hashtags & CTAs in 5 tones × 6 languages" },
    { name: "get_analytics", desc: "Fetch Views, Retention, CTR, Engagement Rate & top-performing videos" },
    { name: "get_queue", desc: "Inspect live queue jobs, retries, rate limits & connected accounts" },
    { name: "create_campaign", desc: "Build automated multi-day campaigns with anti-duplicate rules" },
  ];

  return (
    <div className="studio-workspace-container flex flex-col gap-6 sm:gap-7">
      <section>
        <h1 className="text-[24px] font-semibold tracking-tight leading-tight">
          {tx("AI Automation & MCP Control Center")}
        </h1>
        <p className="text-[12.5px] mt-1 max-w-[68ch]" style={{ color: "var(--text-muted)" }}>
          {tx("Connect Claude, ChatGPT, Codex, OpenCode, Cursor, or Google Antigravity to direct videos AND automate multi-platform publishing via MCP.")}
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 studio-panel p-5">
          <ConnectivitySettingsPanel view="mcp" />
        </div>
        <div className="lg:col-span-5 studio-panel p-5 flex flex-col gap-3">
          <h2 className="text-[13px] font-semibold">{tx("Auto Publisher MCP Tools (9)")}</h2>
          <div className="flex flex-col gap-2">
            {mcpPublisherTools.map((tool) => (
              <div
                key={tool.name}
                className="rounded-xl px-3 py-2.5"
                style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
              >
                <div className="font-mono-code text-[11px] font-medium" style={{ color: "var(--accent-primary)" }}>
                  {tx(tool.name)}
                </div>
                <div className="text-[11px] mt-0.5 leading-snug" style={{ color: "var(--text-muted)" }}>
                  {tx(tool.desc)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
