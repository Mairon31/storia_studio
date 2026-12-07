import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type { ShapeKind, TransitionType } from "@storia/schema";
import { TRANSITION_CATALOG, TransitionThumb } from "./TransitionsLibraryPanel";
import { tx, useUiText } from "../i18n";

// ============================================================================
// 1. VISUAL PROCEDURAL SHAPE GRID (13 Remotion Shapes with crisp live SVG icons)
// ============================================================================

const SHAPE_ITEMS: { id: ShapeKind; label: string; svg: (fill: string, stroke: string) => React.ReactNode }[] = [
  {
    id: "rounded_rect",
    label: "Rect. Red.",
    svg: (f, s) => <rect x="6" y="10" width="28" height="20" rx="6" fill={f} stroke={s} strokeWidth="2" />,
  },
  {
    id: "rect",
    label: "Rectángulo",
    svg: (f, s) => <rect x="6" y="10" width="28" height="20" fill={f} stroke={s} strokeWidth="2" />,
  },
  {
    id: "circle",
    label: "Círculo",
    svg: (f, s) => <circle cx="20" cy="20" r="12" fill={f} stroke={s} strokeWidth="2" />,
  },
  {
    id: "ring",
    label: "Anillo",
    svg: (_f, s) => <circle cx="20" cy="20" r="11" fill="none" stroke={s} strokeWidth="4" />,
  },
  {
    id: "line",
    label: "Línea",
    svg: (_f, s) => <line x1="6" y1="20" x2="34" y2="20" stroke={s} strokeWidth="4" strokeLinecap="round" />,
  },
  {
    id: "arrow",
    label: "Flecha",
    svg: (f, s) => (
      <path d="M6 20 H27 M21 12 L32 20 L21 28" fill="none" stroke={f || s} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    id: "callout",
    label: "Globo",
    svg: (f, s) => (
      <path d="M7 9 H33 A3 3 0 0 1 36 12 V24 A3 3 0 0 1 33 27 H23 L18 33 L16 27 H7 A3 3 0 0 1 4 24 V12 A3 3 0 0 1 7 9 Z" fill={f} stroke={s} strokeWidth="1.8" />
    ),
  },
  {
    id: "pie",
    label: "Gráfico Pie",
    svg: (f, s) => (
      <>
        <circle cx="20" cy="20" r="12" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" />
        <path d="M20 20 L20 8 A12 12 0 1 1 8.5 23.5 Z" fill={f} stroke={s} strokeWidth="1.5" />
      </>
    ),
  },
  {
    id: "star",
    label: "Estrella",
    svg: (f, s) => (
      <polygon points="20,6 24,15 34,16 26.5,22.5 28.5,33 20,27.5 11.5,33 13.5,22.5 6,16 16,15" fill={f} stroke={s} strokeWidth="1.6" />
    ),
  },
  {
    id: "spark",
    label: "Destello",
    svg: (f, s) => (
      <path d="M20 5 Q21 19 35 20 Q21 21 20 35 Q19 21 5 20 Q19 19 20 5 Z" fill={f} stroke={s} strokeWidth="1.5" />
    ),
  },
  {
    id: "triangle",
    label: "Triángulo",
    svg: (f, s) => <polygon points="20,7 34,31 6,31" fill={f} stroke={s} strokeWidth="2" />,
  },
  {
    id: "polygon",
    label: "Polígono",
    svg: (f, s) => <polygon points="20,6 32,13 32,27 20,34 8,27 8,13" fill={f} stroke={s} strokeWidth="2" />,
  },
  {
    id: "heart",
    label: "Corazón",
    svg: (f, s) => (
      <path d="M20 33 C11 26 6 20 6 14 C6 9.5 9.5 6.5 13.5 6.5 C16.5 6.5 18.8 8.2 20 10.4 C21.2 8.2 23.5 6.5 26.5 6.5 C30.5 6.5 34 9.5 34 14 C34 20 29 26 20 33 Z" fill={f} stroke={s} strokeWidth="1.6" />
    ),
  },
  {
    id: "dimension_ruler",
    label: "Cota / Regla",
    svg: (f, s) => (
      <path d="M20 7 V33 M13 7 H27 M13 33 H27" fill="none" stroke={f || s} strokeWidth="2.8" strokeLinecap="round" />
    ),
  },
  {
    id: "chip_grid",
    label: "Chip FPGA",
    svg: (f, s) => (
      <>
        <rect x="10" y="10" width="20" height="20" rx="3" fill="#11141c" stroke={s} strokeWidth="1.6" />
        <rect x="13" y="13" width="5" height="5" rx="1" fill={f} />
        <rect x="22" y="13" width="5" height="5" rx="1" fill="#ff4824" />
        <rect x="13" y="22" width="5" height="5" rx="1" fill="#374151" />
        <rect x="22" y="22" width="5" height="5" rx="1" fill={f} />
      </>
    ),
  },
  {
    id: "halftone_disc",
    label: "Disco Halftone",
    svg: (_f, s) => (
      <>
        <ellipse cx="20" cy="22" rx="14" ry="7" fill="rgba(255,255,255,0.14)" stroke={s} strokeWidth="1.6" strokeDasharray="2 2" />
        <ellipse cx="18" cy="21" rx="7" ry="3.5" fill="rgba(255,255,255,0.45)" />
      </>
    ),
  },
  {
    id: "radar_cone",
    label: "Haz / Radar",
    svg: (f, s) => (
      <>
        <polygon points="20,7 7,33 33,33" fill={f} fillOpacity="0.32" />
        <path d="M13 24 Q20 28 27 24 M10 30 Q20 35 30 30" fill="none" stroke={s} strokeWidth="1.8" />
      </>
    ),
  },
  {
    id: "oscilloscope",
    label: "Osciloscopio",
    svg: (f, s) => (
      <>
        <rect x="5" y="9" width="30" height="22" rx="4" fill="#0d1117" stroke={s} strokeWidth="1.6" />
        <path d="M8 20 Q12 11 16 20 T24 20 T32 20" fill="none" stroke={f} strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: "battery_gauge",
    label: "Batería / Nivel",
    svg: (f, s) => (
      <>
        <rect x="5" y="12" width="26" height="16" rx="3" fill="#0e1118" stroke={s} strokeWidth="2" />
        <rect x="32" y="16" width="3" height="8" rx="1" fill={s} />
        <rect x="8" y="15" width="16" height="10" rx="1.5" fill={f} />
      </>
    ),
  },
  {
    id: "force_arrow",
    label: "Vector Fuerza",
    svg: (f, s) => (
      <>
        <line x1="6" y1="20" x2="26" y2="20" stroke={f} strokeWidth="5" strokeLinecap="round" />
        <polygon points="35,20 22,11 22,29" fill={f} stroke={s} strokeWidth="1" />
      </>
    ),
  },
  {
    id: "bar_chart",
    label: "Barras",
    svg: (f, s) => (
      <>
        <line x1="6" y1="32" x2="34" y2="32" stroke={s} strokeWidth="2" strokeLinecap="round" />
        <rect x="8" y="20" width="6" height="11" rx="1.5" fill="#4facfe" />
        <rect x="17" y="13" width="6" height="18" rx="1.5" fill={f} />
        <rect x="26" y="8" width="6" height="23" rx="1.5" fill="#e94560" />
      </>
    ),
  },
  {
    id: "line_chart",
    label: "Curva",
    svg: (f, s) => (
      <>
        <polyline points="6,30 14,22 22,25 33,10" fill="none" stroke={f} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="14" cy="22" r="2.3" fill={s} />
        <circle cx="22" cy="25" r="2.3" fill={s} />
        <circle cx="33" cy="10" r="2.8" fill="#f9ed69" />
      </>
    ),
  },
  {
    id: "progress_bar",
    label: "Progreso",
    svg: (f, s) => (
      <>
        <rect x="5" y="15" width="30" height="10" rx="5" fill="#0f3460" stroke={s} strokeWidth="1.5" />
        <rect x="6.5" y="16.5" width="19" height="7" rx="3.5" fill={f} />
      </>
    ),
  },
  {
    id: "zoom_circle",
    label: "Lupa Zoom",
    svg: (f, s) => (
      <>
        <circle cx="18" cy="18" r="10.5" fill="rgba(79,172,254,0.18)" stroke={f} strokeWidth="2.5" />
        <line x1="25.5" y1="25.5" x2="34" y2="34" stroke={s} strokeWidth="3.2" strokeLinecap="round" />
      </>
    ),
  },
  {
    id: "leader_callout",
    label: "Anotación",
    svg: (f, s) => (
      <>
        <circle cx="8" cy="29" r="3" fill={f} />
        <polyline points="10,27 16,16 21,16" fill="none" stroke={f} strokeWidth="2" strokeLinecap="round" />
        <rect x="20" y="10" width="15" height="11" rx="3" fill="#0f3460" stroke={s} strokeWidth="1.4" />
      </>
    ),
  },
];

export const VisualShapeGrid: React.FC<{
  value: ShapeKind;
  fillColor?: string;
  strokeColor?: string;
  onChange: (shape: ShapeKind) => void;
}> = ({ value, fillColor, strokeColor, onChange }) => {
  useUiText();
  const fill = fillColor || "#4ce6c8";
  const stroke = strokeColor || "#ffffff";
  return (
    <div className="grid grid-cols-4 gap-1">
      {SHAPE_ITEMS.map((item) => {
        const isSel = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className="rounded-lg p-1 flex flex-col items-center gap-0.5 cursor-pointer transition-all relative"
            style={{
              background: isSel ? "var(--glass-active)" : "rgba(0,0,0,0.22)",
              border: `1px solid ${isSel ? "var(--accent-primary)" : "var(--border-subtle)"}`,
            }}
            title={tx(item.label)}
          >
            <svg viewBox="0 0 40 40" className="w-7 h-7">
              {item.svg(fill, stroke)}
            </svg>
            <span
              className="text-[8.5px] truncate max-w-full leading-none"
              style={{ color: isSel ? "var(--accent-primary)" : "var(--text-secondary)" }}
            >
              {tx(item.label)}
            </span>
          </button>
        );
      })}
    </div>
  );
};

// ============================================================================
// 2. VISUAL PROCEDURAL BACKGROUND SETS GRID (14 Scenery Previews)
// ============================================================================

const PROCEDURAL_BG_CARDS: { id: string; label: string; bg: string; accent: string; horizon: string }[] = [
  { id: "living_room", label: "Sala", bg: "linear-gradient(180deg, #2d2640, #5c3d3b)", accent: "#fbbf24", horizon: "#3b2314" },
  { id: "dining_family", label: "Comedor", bg: "linear-gradient(180deg, #3b2824, #7c4d3a)", accent: "#fde68a", horizon: "#2e1b14" },
  { id: "childhood_room", label: "Cuarto", bg: "linear-gradient(180deg, #1e3a5f, #64748b)", accent: "#f9a8d4", horizon: "#1e293b" },
  { id: "city_crosswalk", label: "Ciudad", bg: "linear-gradient(180deg, #0f172a, #334155)", accent: "#38bdf8", horizon: "#111827" },
  { id: "memory_corridor", label: "Pasillo", bg: "linear-gradient(180deg, #1c1917, #57534e)", accent: "#fcd34d", horizon: "#0c0a09" },
  { id: "sunset_hill", label: "Atardecer", bg: "linear-gradient(180deg, #7c2d12, #fb7185 60%, #fde047)", accent: "#fffbeb", horizon: "#3b0764" },
  { id: "observatory", label: "Observatorio", bg: "linear-gradient(180deg, #020617, #1e1b4b)", accent: "#93c5fd", horizon: "#0f172a" },
  { id: "cafe", label: "Cafetería", bg: "linear-gradient(180deg, #3f2318, #92400e)", accent: "#fed7aa", horizon: "#27140d" },
  { id: "park", label: "Parque", bg: "linear-gradient(180deg, #0ea5e9, #bae6fd 65%, #22c55e)", accent: "#fef08a", horizon: "#15803d" },
  { id: "street", label: "Calle", bg: "linear-gradient(180deg, #1e293b, #475569)", accent: "#f59e0b", horizon: "#0f172a" },
  { id: "studio", label: "Estudio", bg: "linear-gradient(180deg, #111827, #312e81)", accent: "#4ce6c8", horizon: "#090d16" },
  { id: "library", label: "Biblioteca", bg: "linear-gradient(180deg, #271710, #6b3d24)", accent: "#fcd34d", horizon: "#1a0f0a" },
  { id: "hospital", label: "Clínica", bg: "linear-gradient(180deg, #0f766e, #cbd5e1)", accent: "#ffffff", horizon: "#334155" },
  { id: "forest", label: "Bosque", bg: "linear-gradient(180deg, #064e3b, #047857 65%, #022c22)", accent: "#a7f3d0", horizon: "#052e16" },
  { id: "stylized_3d_stage", label: "Estudio 3D", bg: "linear-gradient(180deg, #2b3b68, #101629)", accent: "#38bdf8", horizon: "#161f3b" },
  { id: "kurzgesagt_cosmos", label: "Kurzgesagt Cosmos", bg: "linear-gradient(180deg, #1a1a2e, #16213e 60%, #0f3460)", accent: "#00b8a9", horizon: "#0f3460" },
  { id: "kurzgesagt_ocean", label: "Kurzgesagt Océano", bg: "linear-gradient(180deg, #0a1628, #132743 60%, #1e3a5f)", accent: "#4facfe", horizon: "#0d2138" },
  { id: "kurzgesagt_biology", label: "Kurzgesagt Biología", bg: "linear-gradient(180deg, #1a2e1a, #264d26 65%, #132a1b)", accent: "#00b894", horizon: "#132a1b" },
  { id: "kurzgesagt_energy", label: "Kurzgesagt Energía", bg: "linear-gradient(180deg, #2d1b2e, #3d2a3e 60%, #4d3a4e)", accent: "#f9ed69", horizon: "#241326" },
  { id: "anime_sky_cel", label: "Cielo Anime", bg: "linear-gradient(180deg, #1d6fe2, #f7c59f)", accent: "#ffffff", horizon: "#216b43" },
  { id: "retro_psx_arena", label: "Arena PSX", bg: "linear-gradient(180deg, #271b4a, #5c2459)", accent: "#22d3ee", horizon: "#0b0e21" },
  { id: "paper_cutout_stage", label: "Papel Craft", bg: "linear-gradient(180deg, #f7efe0, #e7dac2)", accent: "#f2b149", horizon: "#3b7a72" },
  { id: "pixel_stage_b7", label: "Pixel 16-bit", bg: "linear-gradient(180deg, #161c3d, #29366b)", accent: "#4ce6c8", horizon: "#232d52" },
  { id: "scitech_dotgrid", label: "Dot-Matrix Lab", bg: "linear-gradient(180deg, #0b0d12, #12151f)", accent: "#ccff00", horizon: "#181d29" },
  { id: "cutaway_strata", label: "Corte Estratos", bg: "linear-gradient(180deg, #1d1836, #76507d 54%, #593c23 55%, #191009)", accent: "#f5c24b", horizon: "#3d2715" },
  { id: "contour_chamber", label: "Cámara Relieve", bg: "linear-gradient(180deg, #070609, #2b1d12 65%, #5c3d22)", accent: "#d8a972", horizon: "#3a2515" },
  { id: "diorama_25d_stage", label: "Diorama 2.5D", bg: "linear-gradient(180deg, #0b1226, #3b385c 62%, #242d3e)", accent: "#fbbf24", horizon: "#1b2230" },
  { id: "studio_3d_world", label: "Mundo 3D Cine", bg: "linear-gradient(180deg, #050914, #193159 60%, #070d1c)", accent: "#38bdf8", horizon: "#0f1d3a" },
  { id: "hybrid_2d3d_world", label: "3D Azotea 2D×3D", bg: "linear-gradient(180deg, #0b1026, #6b3564 56%, #e87b5a 70%, #161d30)", accent: "#ff5c8a", horizon: "#1d2336" },
  { id: "hybrid_3d_cyberstreet", label: "3D Calle Neón", bg: "linear-gradient(180deg, #050712, #25143b 58%, #090b14)", accent: "#00e5ff", horizon: "#1d1330" },
  { id: "hybrid_3d_sanctuary", label: "3D Santuario", bg: "linear-gradient(180deg, #1f4e8c, #f7dca8 62%, #d6c7b2)", accent: "#ffe49e", horizon: "#8f7758" },
];

export const VisualProceduralBgGrid: React.FC<{
  value: string;
  onChange: (setId: string) => void;
}> = ({ value, onChange }) => { useUiText(); return ((
  <div className="grid grid-cols-3 gap-1.5 max-h-[168px] overflow-y-auto pr-0.5">
    {PROCEDURAL_BG_CARDS.map((card) => {
      const isSel = value === card.id;
      return (
        <button
          key={card.id}
          type="button"
          onClick={() => onChange(card.id)}
          className="rounded-lg p-1 flex flex-col gap-1 cursor-pointer transition-all relative"
          style={{
            background: isSel ? "var(--glass-active)" : "rgba(0,0,0,0.22)",
            border: `1px solid ${isSel ? "var(--accent-primary)" : "var(--border-subtle)"}`,
          }}
        >
          <div
            className="w-full h-9 rounded-md relative overflow-hidden"
            style={{ background: card.bg }}
          >
            <div
              className="absolute top-1.5 right-2 w-2.5 h-2.5 rounded-full opacity-85"
              style={{ background: card.accent, boxShadow: `0 0 8px ${card.accent}` }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-3"
              style={{ background: card.horizon, opacity: 0.78 }}
            />
            {isSel && (
              <span
                className="absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center"
                style={{ background: "var(--accent-primary)", color: "var(--accent-ink)" }}
              >
                <Check size={9} strokeWidth={3} />
              </span>
            )}
          </div>
          <span
            className="text-[9px] font-medium truncate w-full text-center leading-tight"
            style={{ color: isSel ? "var(--accent-primary)" : "var(--text-secondary)" }}
          >
            {tx(card.label)}
          </span>
        </button>
      );
    })}
  </div>
)); };

// ============================================================================
// 3. VISUAL TRANSITION PICKER FOR INSPECTOR (Replaces blind <select> lists)
// ============================================================================

export const VisualTransitionPicker: React.FC<{
  label: string;
  badge?: string;
  value: TransitionType;
  accentColor?: string;
  onChange: (next: TransitionType) => void;
}> = ({ label, badge, value, accentColor = "#ffd447", onChange }) => {
  useUiText();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const currentDef = TRANSITION_CATALOG.find((t) => t.id === value) ?? TRANSITION_CATALOG[0]!;

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full rounded-xl p-1.5 flex items-center gap-2 cursor-pointer transition-colors text-left"
        style={{
          background: open ? "var(--glass-active)" : "rgba(0,0,0,0.24)",
          border: `1px solid ${open ? "var(--accent-primary)" : "var(--border-subtle)"}`,
        }}
      >
        <div className="w-12 shrink-0 pointer-events-none">
          <TransitionThumb type={value} accentColor={accentColor} animate={open} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1 text-[9px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            <span>{label}</span>
            {badge && <span className="font-mono-code opacity-80">{badge}</span>}
          </div>
          <div className="text-[11px] font-semibold truncate" style={{ color: "var(--text-primary)" }}>
            {tx(currentDef.label)}
          </div>
        </div>
        <span className="shrink-0" style={{ color: "var(--text-secondary)" }}>
          {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </span>
      </button>

      {open && (
        <div
          className="rounded-xl p-1.5 grid grid-cols-3 gap-1.5 max-h-[195px] overflow-y-auto"
          style={{ background: "rgba(0,0,0,0.28)", border: "1px solid var(--border-subtle)" }}
        >
          {TRANSITION_CATALOG.map((item) => {
            const isSel = item.id === value;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setHovered(item.id)}
                onMouseLeave={() => setHovered((c) => (c === item.id ? null : c))}
                onClick={() => {
                  onChange(item.id);
                  setOpen(false);
                }}
                className="rounded-lg p-1 flex flex-col gap-1 cursor-pointer relative"
                style={{
                  background: isSel ? "var(--glass-active)" : "rgba(0,0,0,0.22)",
                  border: `1px solid ${isSel ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                }}
                title={tx(item.desc)}
              >
                <TransitionThumb
                  type={item.id}
                  accentColor={accentColor}
                  animate={hovered === item.id || isSel}
                />
                <span
                  className="text-[9px] font-medium truncate w-full text-center leading-tight"
                  style={{ color: isSel ? "var(--accent-primary)" : "var(--text-secondary)" }}
                >
                  {tx(item.label)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
