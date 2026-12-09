import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AudioLines,
  Bookmark,
  Captions,
  Clapperboard,
  Command,
  Download,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  Magnet,
  Moon,
  Package,
  Palette,
  Play,
  Plus,
  Redo2,
  Save,
  Scissors,
  Search,
  Settings,
  Shapes,
  Sparkles,
  Type,
  Undo2,
  Volume2,
} from "lucide-react";
import { studioApi } from "../lib/api";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

interface PaletteCommand {
  id: string;
  group: string;
  label: string;
  hint?: string;
  shortcut?: string;
  icon: React.ReactNode;
  run: () => void | Promise<void>;
}

export const CommandPaletteModal: React.FC = () => {
  useUiText();
  const open = useStudioStore((s) => s.commandPaletteOpen);
  const setOpen = useStudioStore((s) => s.setCommandPaletteOpen);
  const project = useStudioStore((s) => s.project);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const selectedAudioClip = useStudioStore((s) => s.selectedAudioClip);

  const togglePlay = useStudioStore((s) => s.togglePlay);
  const saveProjectNow = useStudioStore((s) => s.saveProjectNow);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const toggleSnap = useStudioStore((s) => s.toggleSnap);
  const toggleSafeZones = useStudioStore((s) => s.toggleSafeZones);
  const toggleTheme = useStudioStore((s) => s.toggleTheme);
  const setExportModalOpen = useStudioStore((s) => s.setExportModalOpen);
  const setBrandKitsModalOpen = useStudioStore((s) => s.setBrandKitsModalOpen);
  const setThumbnailModalOpen = useStudioStore((s) => s.setThumbnailModalOpen);
  const setSettingsModalOpen = useStudioStore((s) => s.setSettingsModalOpen);
  const setActiveLeftTab = useStudioStore((s) => s.setActiveLeftTab);
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const splitAudioClipAtPlayhead = useStudioStore((s) => s.splitAudioClipAtPlayhead);
  const dispatchOps = useStudioStore((s) => s.dispatchOps);
  const selectScene = useStudioStore((s) => s.selectScene);
  const setProjectFromRemote = useStudioStore((s) => s.setProjectFromRemote);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);
  const revertLastAiTurn = useStudioStore((s) => s.revertLastAiTurn);

  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const commands: PaletteCommand[] = useMemo(() => {
    const activeScene = project.scenes.find((s) => s.id === selectedSceneId) ?? project.scenes[0];
    return [
      {
        id: "play",
        group: "Reproducción",
        label: "Reproducir / Pausar vista previa",
        shortcut: "Espacio",
        icon: <Play size={14} />,
        run: () => togglePlay(),
      },
      {
        id: "save",
        group: "Proyecto",
        label: "Guardar proyecto ahora",
        shortcut: "Ctrl+S",
        icon: <Save size={14} />,
        run: () => void saveProjectNow(),
      },
      {
        id: "export-mp4",
        group: "Exportación",
        label: "Exportar Video MP4 (FFmpeg 1:1)",
        shortcut: "Ctrl+E",
        icon: <Download size={14} />,
        run: () => setExportModalOpen(true),
      },
      {
        id: "thumbnail",
        group: "Exportación",
        label: "Generar miniatura / portada (16:9, 9:16, 1:1)",
        hint: "YouTube / Reels / TikTok",
        icon: <ImageIcon size={14} />,
        run: () => setThumbnailModalOpen(true),
      },
      {
        id: "export-storia",
        group: "Proyecto",
        label: "Exportar paquete portable (.storia)",
        hint: "Incluye project.json, assets y credits.txt",
        icon: <Package size={14} />,
        run: () => {
          const url = studioApi.getExportStoriaUrl(project.id, false);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${project.id}.storia`;
          a.rel = "noopener noreferrer";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        },
      },
      {
        id: "brand-kits",
        group: "Marca e IA",
        label: "Abrir Kits de Marca (Brand Kits)",
        hint: "Paleta, fuentes, estilo, marca de agua",
        icon: <Sparkles size={14} />,
        run: () => setBrandKitsModalOpen(true),
      },
      {
        id: "beat-grid",
        group: "Audio y Ritmo",
        label: "Detectar Beat Grid musical (BPM + latidos)",
        hint: "Analiza la pista de música y dibuja beats",
        icon: <Activity size={14} />,
        run: async () => {
          setBusyNotice(tx("Detectando BPM y Beat Grid musical…"));
          try {
            const res = await studioApi.detectAudioBeats(project.id, { alignScenes: false, addMarkers: false });
            setProjectFromRemote(res.project, res.receipt);
            setBusyNotice(tx("Beat Grid detectado: {{v0}} BPM ({{v1}} beats)", { v0: res.beatGrid.bpm, v1: res.beatGrid.beats.length }));
            window.setTimeout(() => setBusyNotice(null), 2800);
          } catch (err) {
            setBusyNotice(null);
            useStudioStore.setState({ lastError: err instanceof Error ? err.message : String(err) });
          }
        },
      },
      {
        id: "jump-cut",
        group: "Audio y Ritmo",
        label: "Auto Jump-Cut: cortar silencios del clip de audio",
        hint: selectedAudioClip ? tx("Sobre el clip seleccionado") : tx("Selecciona un clip de voz primero"),
        icon: <Scissors size={14} />,
        run: async () => {
          const target =
            selectedAudioClip ??
            (() => {
              const vt = project.audioTracks.find((t) => t.role === "voice" && t.clips.length > 0) ??
                project.audioTracks.find((t) => t.clips.length > 0);
              return vt && vt.clips[0] ? { trackId: vt.id, clipId: vt.clips[0].id } : null;
            })();
          if (!target) {
            useStudioStore.setState({ lastError: tx("No hay ningún clip de audio en el Timeline.") });
            return;
          }
          setBusyNotice(tx("Analizando silencios (Auto Jump-Cut)…"));
          try {
            const res = await studioApi.audioJumpCut(project.id, {
              trackId: target.trackId,
              clipId: target.clipId,
              syncSubtitles: true,
            });
            setProjectFromRemote(res.project, res.receipt);
            setBusyNotice(
              res.removedSec > 0
                ? tx("Auto Jump-Cut: {{v0}}s de silencio eliminados ({{v1}} fragmentos).", { v0: res.removedSec.toFixed(1), v1: res.cutsCount })
                : tx("No se detectaron silencios largos para recortar."),
            );
            window.setTimeout(() => setBusyNotice(null), 3000);
          } catch (err) {
            setBusyNotice(null);
            useStudioStore.setState({ lastError: err instanceof Error ? err.message : String(err) });
          }
        },
      },
      {
        id: "split-audio",
        group: "Audio y Ritmo",
        label: "Dividir clip de audio en el cabezal",
        icon: <Scissors size={14} />,
        run: () => {
          if (selectedAudioClip) {
            splitAudioClipAtPlayhead(selectedAudioClip.trackId, selectedAudioClip.clipId);
          }
        },
      },
      {
        id: "add-scene",
        group: "Edición",
        label: "Añadir nueva escena",
        icon: <Plus size={14} />,
        run: () => {
          const id = `scene_${Date.now().toString(36)}`;
          dispatchOps([
            {
              op: "scene.add",
              scene: {
                id,
                name: tx("Escena {{v0}}", { v0: project.scenes.length + 1 }),
                duration: 4,
                mood: "dusk",
                camera: {
                  framing: "wide",
                  x: 0.5,
                  y: 0.5,
                  zoom: 1,
                  rotation: 0,
                  handheld: { enabled: false, intensity: 0.2, frequency: 1 },
                  parallaxStrength: 1,
                  impulses: [],
                  keyframes: {},
                },
                transitionIn: { type: "fade", duration: 0.25 },
                transitionOut: { type: "cut", duration: 0 },
                layers: [],
              },
            },
          ]);
          selectScene(id, true);
        },
      },
      {
        id: "add-text",
        group: "Edición",
        label: "Añadir capa de Texto / Título",
        icon: <Layers size={14} />,
        run: () => {
          if (!activeScene) return;
          dispatchOps([
            {
              op: "layer.add",
              sceneId: activeScene.id,
              layer: {
                id: `txt_${Date.now().toString(36)}`,
                type: "text",
                name: tx("Título"),
                variant: "kinetic_title",
                text: tx("NUEVO TÍTULO"),
                fontFamily: "Figtree",
                fontWeight: 800,
                fontSize: 58,
                color: "#ffffff",
                accentColor: "#f7c8d6",
                strokeColor: "#0a0d16",
                strokeWidth: 6,
                align: "center",
                maxWidth: 0.84,
                start: 0,
                visible: true,
                locked: false,
                zIndex: 25,
                parallaxDepth: 0,
                blendMode: "normal",
                transform: {
                  x: 0.5,
                  y: 0.24,
                  anchor: { x: 0.5, y: 0.5 },
                  scaleX: 1,
                  scaleY: 1,
                  rotation: 0,
                  opacity: 1,
                  flipX: false,
                  flipY: false,
                },
                keyframes: {},
              },
            },
          ]);
        },
      },
      {
        id: "undo",
        group: "Edición",
        label: "Deshacer última acción",
        shortcut: "Ctrl+Z",
        icon: <Undo2 size={14} />,
        run: () => undo(),
      },
      {
        id: "redo",
        group: "Edición",
        label: "Rehacer acción",
        shortcut: "Ctrl+Y",
        icon: <Redo2 size={14} />,
        run: () => redo(),
      },
      {
        id: "revert-ai",
        group: "Marca e IA",
        label: "Revertir último turno del agente IA (MCP)",
        icon: <Undo2 size={14} />,
        run: () => void revertLastAiTurn(),
      },
      {
        id: "tab-assets",
        group: "Paneles",
        label: "Ir a Assets / Importar Video B-Roll",
        icon: <FolderOpen size={14} />,
        run: () => setActiveLeftTab("assets"),
      },
      {
        id: "tab-styles",
        group: "Paneles",
        label: "Explorar Estilos Visuales y Skills IA (107 estilos)",
        icon: <Palette size={14} />,
        run: () => setActiveView("styles"),
      },
      {
        id: "tab-audio",
        group: "Paneles",
        label: "Abrir Librería de Audio, SFX y Música",
        icon: <Volume2 size={14} />,
        run: () => setActiveLeftTab("audio"),
      },
      {
        id: "tab-tts",
        group: "Paneles",
        label: "Abrir Estudio de Voz IA (TTS)",
        icon: <AudioLines size={14} />,
        run: () => setActiveLeftTab("tts"),
      },
      {
        id: "tab-subs",
        group: "Paneles",
        label: "Abrir Editor de Subtítulos",
        icon: <Captions size={14} />,
        run: () => setActiveLeftTab("subtitles"),
      },
      {
        id: "tab-vectors",
        group: "Paneles",
        label: "Abrir Librería Vectorial",
        icon: <Shapes size={14} />,
        run: () => setActiveLeftTab("vectors"),
      },
      {
        id: "settings-fonts",
        group: "Configuración",
        label: "Importar o buscar fuentes gratuitas (Google Fonts, Fontshare)",
        icon: <Type size={14} />,
        run: () => setSettingsModalOpen(true, "fonts"),
      },
      {
        id: "community-packs",
        group: "Configuración",
        label: "Gestionar Packs de Comunidad (.storiapack)",
        icon: <Package size={14} />,
        run: () => setSettingsModalOpen(true, "community_packs"),
      },
      {
        id: "settings-mcp",
        group: "Configuración",
        label: "Configurar MCP para IAs y Túneles",
        icon: <Settings size={14} />,
        run: () => setSettingsModalOpen(true, "mcp"),
      },
      {
        id: "toggle-snap",
        group: "Vista",
        label: "Activar / desactivar Imán de alineación (Snap)",
        icon: <Magnet size={14} />,
        run: () => toggleSnap(),
      },
      {
        id: "toggle-safe",
        group: "Vista",
        label: "Mostrar / ocultar Zonas Seguras",
        icon: <Film size={14} />,
        run: () => toggleSafeZones(),
      },
      {
        id: "toggle-theme",
        group: "Vista",
        label: "Cambiar tema Claro / Oscuro",
        icon: <Moon size={14} />,
        run: () => toggleTheme(),
      },
      {
        id: "go-home",
        group: "Proyecto",
        label: "Volver a Inicio (Lista de proyectos)",
        icon: <Clapperboard size={14} />,
        run: () => setActiveView("home"),
      },
    ];
  }, [
    project,
    selectedSceneId,
    selectedAudioClip,
    togglePlay,
    saveProjectNow,
    undo,
    redo,
    toggleSnap,
    toggleSafeZones,
    toggleTheme,
    setExportModalOpen,
    setBrandKitsModalOpen,
    setThumbnailModalOpen,
    setSettingsModalOpen,
    setActiveLeftTab,
    setActiveView,
    splitAudioClipAtPlayhead,
    dispatchOps,
    selectScene,
    setProjectFromRemote,
    setBusyNotice,
    revertLastAiTurn,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        (c.hint?.toLowerCase().includes(q) ?? false),
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  if (!open) return null;

  const execute = (cmd: PaletteCommand) => {
    setOpen(false);
    void cmd.run();
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-start justify-center pt-[12vh] px-3"
      style={{ background: "rgba(5, 7, 12, 0.72)", backdropFilter: "blur(6px)" }}
      onClick={() => setOpen(false)}
    >
      <div
        className="glass-elevated w-full max-w-[560px] rounded-2xl overflow-hidden shadow-2xl border"
        style={{ borderColor: "var(--border-strong)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-2.5 px-3.5 py-2.5 border-b"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <Search size={15} style={{ color: "var(--text-muted)" }} />
          <input
            ref={inputRef}
            type="text"
            className="flex-1 bg-transparent text-[13px] outline-none"
            style={{ color: "var(--text-primary)" }}
            placeholder={tx("Buscar comando, herramienta, estilo o acción… (Ctrl+K)")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                setOpen(false);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                setSelectedIdx((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSelectedIdx((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && filtered[selectedIdx]) {
                e.preventDefault();
                execute(filtered[selectedIdx]!);
              }
            }}
          />
          <span
            className="text-[10px] font-mono-code px-1.5 py-0.5 rounded"
            style={{ background: "var(--glass-hover)", color: "var(--text-muted)" }}
          >
            {tx("ESC")}{" "}</span>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-1.5 flex flex-col gap-0.5">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-[12px]" style={{ color: "var(--text-muted)" }}>
              {tx("Sin comandos que coincidan con “")}{query}”.
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => execute(cmd)}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left cursor-pointer transition-colors"
                  style={{
                    background: active ? "var(--glass-active)" : "transparent",
                    color: active ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="shrink-0"
                      style={{ color: active ? "var(--accent-primary)" : "var(--text-muted)" }}
                    >
                      {cmd.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium truncate">{tx(cmd.label)}</div>
                      {cmd.hint && (
                        <div className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>
                          {tx(cmd.hint)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[9.5px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                      {tx(cmd.group)}
                    </span>
                    {cmd.shortcut && (
                      <span
                        className="text-[10px] font-mono-code px-1.5 py-0.5 rounded"
                        style={{ background: "rgba(255,255,255,0.08)", color: "var(--text-primary)" }}
                      >
                        {cmd.shortcut}
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div
          className="px-3.5 py-1.5 border-t flex items-center justify-between text-[10px] font-mono-code"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
        >
          <span className="flex items-center gap-1">
            <Command size={10} /> {tx("Paleta de comandos ·")}{" "}{filtered.length} {tx("acciones")}{" "}</span>
          <span>{tx("↑↓ navegar · Enter ejecutar")}</span>
        </div>
      </div>
    </div>
  );
};
