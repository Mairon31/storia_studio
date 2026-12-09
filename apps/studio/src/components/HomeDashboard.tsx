import React, { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Camera,
  Clapperboard,
  Copy,
  Download,
  FilePlus2,
  Loader2,
  Monitor,
  Plus,
  Search,
  Smartphone,
  Square,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  AnimationStyleId,
  FLAGSHIP_ANIMATION_STYLE_LIST,
  OPUSCAR_ANIMATION_STYLE_LIST,
} from "@storia/schema";
import { studioApi } from "../lib/api";
import { useStudioStore } from "../store/useStudioStore";
import { ProjectCoverPreview } from "./ProjectCoverPreview";
import { tx, useUiText } from "../i18n";

interface FormatPreset {
  id: string;
  label: string;
  meta: string;
  aspectRatio: "9:16" | "16:9" | "1:1";
  template: "demo" | "blank";
  icon: React.ReactNode;
}

const FORMAT_PRESETS: FormatPreset[] = [
  {
    id: "vertical",
    label: "Vertical 9:16",
    meta: "Reels · Shorts · TikTok",
    aspectRatio: "9:16",
    template: "demo",
    icon: <Smartphone size={15} />,
  },
  {
    id: "horizontal",
    label: "Horizontal 16:9",
    meta: "YouTube · Cinema",
    aspectRatio: "16:9",
    template: "demo",
    icon: <Monitor size={15} />,
  },
  {
    id: "square",
    label: "Cuadrado 1:1",
    meta: "Feed · Clips",
    aspectRatio: "1:1",
    template: "demo",
    icon: <Square size={15} />,
  },
  {
    id: "blank",
    label: "Lienzo en blanco",
    meta: "Empezar desde cero",
    aspectRatio: "9:16",
    template: "blank",
    icon: <FilePlus2 size={15} />,
  },
];

export const HomeDashboard: React.FC = () => {
  useUiText();
  const { t } = useTranslation();
  const projectsList = useStudioStore((s) => s.projectsList);
  const currentProject = useStudioStore((s) => s.project);
  const appSettings = useStudioStore((s) => s.appSettings);

  const loadProject = useStudioStore((s) => s.loadProject);
  const createNewProject = useStudioStore((s) => s.createNewProject);
  const deleteProjectById = useStudioStore((s) => s.deleteProjectById);
  const duplicateProjectById = useStudioStore((s) => s.duplicateProjectById);
  const importLegacyProject = useStudioStore((s) => s.importLegacyProject);
  const updateProjectCover = useStudioStore((s) => s.updateProjectCover);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const [query, setQuery] = useState("");
  const [aspectFilter, setAspectFilter] = useState<"all" | "9:16" | "16:9" | "1:1">("all");
  const [sortBy, setSortBy] = useState<"recent" | "name">("recent");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState(() => tx("Proyecto sin título"));
  const [newTemplate, setNewTemplate] = useState<"demo" | "blank">("demo");
  const [newStyleId, setNewStyleId] = useState<AnimationStyleId>("storia_editorial");
  const [newAspect, setNewAspect] = useState<"9:16" | "16:9" | "1:1">(appSettings.defaultAspectRatio);
  const [newRes, setNewRes] = useState<"720p" | "1080p" | "2k" | "4k">(appSettings.defaultResolution);
  const [newFps, setNewFps] = useState<24 | 30 | 60>(appSettings.defaultFps);
  const [creating, setCreating] = useState(false);
  const [renderingCoverId, setRenderingCoverId] = useState<string | null>(null);

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projectsList.filter((p) => {
      if (aspectFilter !== "all" && p.aspectRatio !== aspectFilter) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    });
    return [...list].sort((a, b) =>
      sortBy === "name"
        ? a.name.localeCompare(b.name)
        : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [projectsList, aspectFilter, query, sortBy]);

  const openPresetModal = (preset: FormatPreset) => {
    setNewName(tx("Proyecto {{v0}}", { v0: projectsList.length + 1 }));
    setNewAspect(preset.aspectRatio);
    setNewTemplate(preset.template);
    setNewRes(appSettings.defaultResolution);
    setNewFps(appSettings.defaultFps);
    setShowCreateModal(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await createNewProject(newName.trim(), newTemplate, {
        aspectRatio: newAspect,
        resolution: newRes,
        fps: newFps,
      });
      if (newStyleId !== "storia_editorial") {
        useStudioStore.getState().dispatchOps([
          {
            op: "project.applyAnimationStyle",
            styleId: newStyleId,
            updateBackgrounds: true,
            updateSubtitles: true,
            updateTransitions: true,
          },
        ]);
      }
      setShowCreateModal(false);
    } finally {
      setCreating(false);
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.name.toLowerCase().endsWith(".storia") || file.name.toLowerCase().endsWith(".tar.gz")) {
        const base64 = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result ?? ""));
          r.onerror = () => reject(new Error("No se pudo leer el paquete .storia"));
          r.readAsDataURL(file);
        });
        const imported = await studioApi.importStoriaPackage({ base64 });
        await loadProject(imported.project.id, true);
        return;
      }
      const txt = await file.text();
      const parsed = JSON.parse(txt) as Record<string, unknown>;
      if (parsed.schemaVersion && Array.isArray(parsed.scenes)) {
        const stem = file.name.replace(/\.json$/i, "").replace(/[^a-zA-Z0-9_-]+/g, "_");
        const id = `${stem}_${Date.now().toString(36).slice(-4)}`;
        const created = await studioApi.createProject({
          id,
          name: String(parsed.name ?? stem),
          template: "blank",
        });
        await studioApi.saveProject({
          ...(parsed as unknown as typeof currentProject),
          id: created.id,
          updatedAt: new Date().toISOString(),
        });
        await loadProject(created.id, true);
      } else {
        await importLegacyProject(parsed);
      }
    } catch (err) {
      useStudioStore.setState({
        lastError: tx("Error al importar proyecto: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }),
      });
    } finally {
      if (importInputRef.current) importInputRef.current.value = "";
    }
  };

  const handleExportProjectJson = async (projectId: string) => {
    const a = document.createElement("a");
    a.href = studioApi.getExportStoriaUrl(projectId, false);
    a.download = `${projectId}.storia`;
    a.click();
  };

  const handleRenderCover = async (projectId: string) => {
    if (renderingCoverId) return;
    setRenderingCoverId(projectId);
    try {
      const res = await studioApi.renderProjectCover(projectId);
      if (res?.coverUrl) {
        updateProjectCover(projectId, res.coverUrl);
      }
      setBusyNotice(tx("Portada del proyecto actualizada."));
      window.setTimeout(() => setBusyNotice(null), 2200);
    } catch (err) {
      useStudioStore.setState({
        lastError: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setRenderingCoverId(null);
    }
  };

  return (
    <div className="studio-workspace-container flex flex-col gap-7 sm:gap-9">
      <input
        ref={importInputRef}
        type="file"
        accept=".storia,.tar.gz,.json,application/json,application/gzip"
        className="hidden"
        onChange={(e) => void handleImportJson(e)}
      />

      {/* Minimal Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight leading-tight">
            {t("home.yourProjects")}
          </h1>
          <p className="text-[12.5px] mt-1" style={{ color: "var(--text-muted)" }}>
            {t("home.welcomeSubtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="studio-btn !px-3.5 !py-2 !text-[12px]"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <Upload size={13} /> {t("common.import")}
          </button>
          <button
            type="button"
            onClick={() => {
              setNewName(`${t("home.projectNameDefault")} ${projectsList.length + 1}`);
              setShowCreateModal(true);
            }}
            className="studio-btn studio-btn-accent !px-4 !py-2 !text-[12px] font-semibold"
          >
            <Plus size={14} /> {t("home.newProject")}
          </button>
        </div>
      </section>

      {/* Subtle Format Quick-Start Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {FORMAT_PRESETS.map((preset) => {
          const presetLabel =
            preset.id === "vertical"
              ? t("home.presetVertical")
              : preset.id === "horizontal"
                ? t("home.presetHorizontal")
                : preset.id === "square"
                  ? t("home.presetSquare")
                  : t("home.presetBlank");
          const presetMeta =
            preset.id === "vertical"
              ? t("home.presetVerticalMeta")
              : preset.id === "horizontal"
                ? t("home.presetHorizontalMeta")
                : preset.id === "square"
                  ? t("home.presetSquareMeta")
                  : t("home.presetBlankMeta");
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => openPresetModal(preset)}
              className="rounded-xl px-4 py-3.5 text-left flex items-center gap-3 cursor-pointer transition-colors hover:bg-white/[0.04]"
              style={{
                background: "var(--glass-surface)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: "var(--glass-hover)", color: "var(--text-secondary)" }}
              >
                {preset.icon}
              </span>
              <div className="min-w-0">
                <div className="text-[12.5px] font-medium truncate">{presetLabel}</div>
                <div className="text-[10.5px] truncate" style={{ color: "var(--text-muted)" }}>
                  {presetMeta}
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Projects Toolbar + Cover Grid */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            {(["all", "9:16", "16:9", "1:1"] as const).map((af) => {
              const active = aspectFilter === af;
              return (
                <button
                  key={af}
                  type="button"
                  onClick={() => setAspectFilter(af)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer transition-colors"
                  style={{
                    background: active ? "var(--glass-active)" : "transparent",
                    color: active ? "var(--text-primary)" : "var(--text-muted)",
                  }}
                >
                  {af === "all" ? `${t("home.allFormats")} (${projectsList.length})` : af}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-52">
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                className="studio-input w-full !pl-8 !py-1.5 !text-[11.5px]"
                placeholder={t("home.searchPlaceholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="studio-input !py-1.5 !text-[11.5px]"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "recent" | "name")}
            >
              <option value="recent" style={{ background: "#14161c", color: "#f3f4f6" }}>
                {t("home.sortRecent")}
              </option>
              <option value="name" style={{ background: "#14161c", color: "#f3f4f6" }}>
                {t("home.sortName")}
              </option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div
            className="rounded-2xl py-16 px-6 text-center flex flex-col items-center gap-2.5"
            style={{ background: "var(--glass-surface)", border: "1px dashed var(--border-subtle)" }}
          >
            <Clapperboard size={24} style={{ color: "var(--text-muted)" }} />
            <div className="text-[13px] font-medium">{t("home.noProjects")}</div>
            <button
              type="button"
              className="studio-btn studio-btn-accent !mt-1 !px-4 !py-1.5 !text-[11.5px]"
              onClick={() => setShowCreateModal(true)}
            >
              <Plus size={13} /> {t("home.createButton")}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((p) => {
              const isActive = currentProject?.id === p.id;
              const isRenderingThis = renderingCoverId === p.id;

              return (
                <article
                  key={p.id}
                  onClick={() => void loadProject(p.id, true)}
                  className="rounded-2xl overflow-hidden flex flex-col group cursor-pointer transition-all duration-200 hover:border-white/25"
                  style={{
                    background: "var(--glass-surface)",
                    border: `1px solid ${isActive ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                  }}
                >
                  {/* Visual Cover / Preview Stage */}
                  <div className="h-44 relative overflow-hidden">
                    <ProjectCoverPreview project={p} size="card" />

                    {/* Top-left minimal aspect & active indicator */}
                    <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
                      {isActive && (
                        <span
                          className="w-2 h-2 rounded-full ring-2 ring-black/40"
                          style={{ background: "var(--accent-primary)" }}
                          title={tx("Proyecto abierto")}
                        />
                      )}
                      <span
                        className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded-md backdrop-blur-md"
                        style={{ background: "rgba(7,8,12,0.58)", color: "rgba(255,255,255,0.82)" }}
                      >
                        {p.aspectRatio}
                      </span>
                    </div>

                    {/* Bottom-left completed status badge */}
                    {p.status === "completed" && (
                      <span
                        className="absolute bottom-2.5 left-2.5 z-20 text-[9.5px] font-medium px-2 py-0.5 rounded-md backdrop-blur-md flex items-center gap-1"
                        style={{ background: "rgba(16,185,129,0.2)", color: "#a7f3d0" }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        {tx("Completed")}
                      </span>
                    )}

                    {/* Bottom-right duration pill */}
                    <span
                      className="absolute bottom-2.5 right-2.5 z-20 text-[10px] font-mono-code tabular-nums px-1.5 py-0.5 rounded-md backdrop-blur-md"
                      style={{ background: "rgba(7,8,12,0.65)", color: "rgba(255,255,255,0.88)" }}
                    >
                      {p.durationSec.toFixed(1)}s
                    </span>

                    {/* Discreet hover quick actions */}
                    <div
                      className="absolute top-2 right-2 z-20 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={Boolean(renderingCoverId)}
                        className="p-1.5 rounded-lg bg-black/65 hover:bg-black/85 text-white/85 backdrop-blur-md cursor-pointer disabled:opacity-50"
                        title={tx("Capturar portada del proyecto")}
                        onClick={() => void handleRenderCover(p.id)}
                      >
                        {isRenderingThis ? <Loader2 size={11} className="animate-spin" /> : <Camera size={11} />}
                      </button>
                      <button
                        type="button"
                        className="p-1.5 rounded-lg bg-black/65 hover:bg-black/85 text-white/85 backdrop-blur-md cursor-pointer"
                        title={tx("Duplicar")}
                        onClick={() => void duplicateProjectById(p.id)}
                      >
                        <Copy size={11} />
                      </button>
                      <button
                        type="button"
                        className="p-1.5 rounded-lg bg-black/65 hover:bg-black/85 text-white/85 backdrop-blur-md cursor-pointer"
                        title={tx("Exportar paquete portable (.storia)")}
                        onClick={() => void handleExportProjectJson(p.id)}
                      >
                        <Download size={11} />
                      </button>
                      <button
                        type="button"
                        className="p-1.5 rounded-lg bg-black/65 hover:bg-red-500/80 text-white/85 backdrop-blur-md cursor-pointer"
                        title={tx("Eliminar")}
                        onClick={() => {
                          if (window.confirm(tx('¿Eliminar permanentemente "{{v0}}"?', { v0: p.name }))) {
                            void deleteProjectById(p.id);
                          }
                        }}
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>

                  {/* Minimal Metadata Footer */}
                  <div className="px-3.5 py-3 flex flex-col gap-1">
                    <div className="text-[13px] font-medium truncate" title={p.name}>
                      {p.name}
                    </div>
                    <div
                      className="text-[10.5px] font-mono-code tabular-nums flex items-center justify-between gap-2"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <span className="truncate">
                        {p.resolution} · {p.fps}{tx("fps ·")}{" "}{p.sceneCount} {tx("esc")}
                      </span>
                      <span className="shrink-0">{new Date(p.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Minimal Create Project Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(5, 7, 12, 0.72)", backdropFilter: "blur(10px)" }}
          onClick={() => setShowCreateModal(false)}
        >
          <form
            onSubmit={(e) => void handleCreate(e)}
            onClick={(e) => e.stopPropagation()}
            className="glass-elevated w-full max-w-[460px] rounded-2xl p-6 flex flex-col gap-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold">{t("home.createModalTitle")}</h3>
              <button type="button" className="studio-btn !p-1" onClick={() => setShowCreateModal(false)}>
                <X size={14} />
              </button>
            </div>

            <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              {t("home.projectNameLabel")}
              <input
                autoFocus
                className="studio-input"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t("home.projectNameDefault")}
              />
            </label>

            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {t("home.formatLabel")}
                <select
                  className="studio-input font-mono-code"
                  value={newAspect}
                  onChange={(e) => setNewAspect(e.target.value as "9:16" | "16:9" | "1:1")}
                >
                  <option value="9:16" style={{ background: "#14161c", color: "#f3f4f6" }}>9:16</option>
                  <option value="16:9" style={{ background: "#14161c", color: "#f3f4f6" }}>16:9</option>
                  <option value="1:1" style={{ background: "#14161c", color: "#f3f4f6" }}>1:1</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {t("home.resolutionLabel")}
                <select
                  className="studio-input font-mono-code"
                  value={newRes}
                  onChange={(e) => setNewRes(e.target.value as "720p" | "1080p" | "2k" | "4k")}
                >
                  <option value="720p" style={{ background: "#14161c", color: "#f3f4f6" }}>720p</option>
                  <option value="1080p" style={{ background: "#14161c", color: "#f3f4f6" }}>1080p</option>
                  <option value="2k" style={{ background: "#14161c", color: "#f3f4f6" }}>2K</option>
                  <option value="4k" style={{ background: "#14161c", color: "#f3f4f6" }}>4K</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {t("home.fpsLabel")}
                <select
                  className="studio-input font-mono-code"
                  value={newFps}
                  onChange={(e) => setNewFps(Number(e.target.value) as 24 | 30 | 60)}
                >
                  <option value={24} style={{ background: "#14161c", color: "#f3f4f6" }}>24</option>
                  <option value={30} style={{ background: "#14161c", color: "#f3f4f6" }}>30</option>
                  <option value={60} style={{ background: "#14161c", color: "#f3f4f6" }}>60</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {t("home.quickStart")}
                <select
                  className="studio-input"
                  value={newTemplate}
                  onChange={(e) => setNewTemplate(e.target.value as "demo" | "blank")}
                >
                  <option value="demo" style={{ background: "#14161c", color: "#f3f4f6" }}>{t("home.templateDemo")}</option>
                  <option value="blank" style={{ background: "#14161c", color: "#f3f4f6" }}>{t("home.templateBlank")}</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                {t("home.styleLabel")}
                <select
                  className="studio-input"
                  value={newStyleId}
                  onChange={(e) => setNewStyleId(e.target.value as AnimationStyleId)}
                >
                  <optgroup label={`${tx("Insignia Storia")} (${FLAGSHIP_ANIMATION_STYLE_LIST.length})`} style={{ background: "#14161c", color: "#94a3b8" }}>
                    {FLAGSHIP_ANIMATION_STYLE_LIST.map((st) => (
                      <option key={st.id} value={st.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                        {st.code} · {st.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={`${tx("Opuscar Film Library")} (${OPUSCAR_ANIMATION_STYLE_LIST.length})`} style={{ background: "#14161c", color: "#94a3b8" }}>
                    {OPUSCAR_ANIMATION_STYLE_LIST.map((st) => (
                      <option key={st.id} value={st.id} style={{ background: "#14161c", color: "#f3f4f6" }}>
                        {st.code} · {st.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button type="button" className="studio-btn !px-3.5 !py-1.5" onClick={() => setShowCreateModal(false)}>
                {t("common.cancel")}
              </button>
              <button type="submit" disabled={creating} className="studio-btn studio-btn-accent !px-4 !py-1.5 font-semibold">
                {creating ? t("home.creating") : t("home.createButton")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
