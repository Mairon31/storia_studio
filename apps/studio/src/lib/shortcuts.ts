import { tx } from "../i18n";

export type ShortcutActionId =
  | "playPause"
  | "stepBack"
  | "stepForward"
  | "commandPalette"
  | "save"
  | "export"
  | "undo"
  | "redo"
  | "splitClip"
  | "toggleSnap"
  | "openBrandKits"
  | "openThumbnail"
  | "deleteLayer";

export interface ShortcutDefinition {
  id: ShortcutActionId;
  category: "Reproducción y Navegación" | "Edición y Proyecto" | "Herramientas Rápidas";
  desc: string;
  defaultCombo: string;
  /** Whether the shortcut should fire even while an input/select has focus (only for Ctrl/Cmd combos). */
  allowInInputs?: boolean;
}

export const SHORTCUT_DEFINITIONS: ShortcutDefinition[] = [
  {
    id: "playPause",
    category: "Reproducción y Navegación",
    desc: "Reproducir / Pausar vista previa",
    defaultCombo: "Space",
  },
  {
    id: "stepBack",
    category: "Reproducción y Navegación",
    desc: "Retroceder 1 fotograma (Shift = 5)",
    defaultCombo: "ArrowLeft",
  },
  {
    id: "stepForward",
    category: "Reproducción y Navegación",
    desc: "Avanzar 1 fotograma (Shift = 5)",
    defaultCombo: "ArrowRight",
  },
  {
    id: "undo",
    category: "Edición y Proyecto",
    desc: "Deshacer última acción",
    defaultCombo: "Ctrl+Z",
  },
  {
    id: "redo",
    category: "Edición y Proyecto",
    desc: "Rehacer acción",
    defaultCombo: "Ctrl+Shift+Z",
  },
  {
    id: "save",
    category: "Edición y Proyecto",
    desc: "Guardar proyecto inmediatamente en disco",
    defaultCombo: "Ctrl+S",
    allowInInputs: true,
  },
  {
    id: "export",
    category: "Edición y Proyecto",
    desc: "Abrir ventana de Exportación MP4",
    defaultCombo: "Ctrl+E",
    allowInInputs: true,
  },
  {
    id: "splitClip",
    category: "Edición y Proyecto",
    desc: "Dividir clip de audio en el playhead",
    defaultCombo: "S",
  },
  {
    id: "toggleSnap",
    category: "Edición y Proyecto",
    desc: "Activar / desactivar imán (Snap) del Timeline",
    defaultCombo: "N",
  },
  {
    id: "deleteLayer",
    category: "Edición y Proyecto",
    desc: "Eliminar capa seleccionada",
    defaultCombo: "Delete",
  },
  {
    id: "commandPalette",
    category: "Herramientas Rápidas",
    desc: "Abrir Paleta de Comandos (búsqueda rápida)",
    defaultCombo: "Ctrl+K",
    allowInInputs: true,
  },
  {
    id: "openBrandKits",
    category: "Herramientas Rápidas",
    desc: "Abrir Kits de Marca (Brand Kits)",
    defaultCombo: "Ctrl+Shift+B",
    allowInInputs: true,
  },
  {
    id: "openThumbnail",
    category: "Herramientas Rápidas",
    desc: "Abrir Generador de Miniaturas y Portadas",
    defaultCombo: "Ctrl+Shift+T",
    allowInInputs: true,
  },
];

export const DEFAULT_CUSTOM_SHORTCUTS: Record<ShortcutActionId, string> = SHORTCUT_DEFINITIONS.reduce(
  (acc, def) => {
    acc[def.id] = def.defaultCombo;
    return acc;
  },
  {} as Record<ShortcutActionId, string>,
);

/** Normalizes a KeyboardEvent into a canonical combo string like `Ctrl+Shift+K`, `Space`, `ArrowLeft`, or `S`. */
export function keyboardEventToCombo(e: KeyboardEvent): string | null {
  const key = e.key;
  if (key === "Control" || key === "Shift" || key === "Alt" || key === "Meta") {
    return null;
  }

  const parts: string[] = [];
  if (e.ctrlKey || e.metaKey) parts.push("Ctrl");
  if (e.altKey) parts.push("Alt");
  if (e.shiftKey) parts.push("Shift");

  let normalizedKey = key;
  if (e.code === "Space" || key === " ") {
    normalizedKey = "Space";
  } else if (key.length === 1) {
    normalizedKey = key.toUpperCase();
  }
  parts.push(normalizedKey);
  return parts.join("+");
}

export function isMacPlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  return /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent || "");
}

export function formatComboLabel(combo: string, isMac = isMacPlatform()): string {
  const base = combo
    .replace(/\bArrowLeft\b/g, "←")
    .replace(/\bArrowRight\b/g, "→")
    .replace(/\bArrowUp\b/g, "↑")
    .replace(/\bArrowDown\b/g, "↓")
    .replace(/\bSpace\b/g, tx("Space"));

  if (isMac) {
    return base
      .replace(/\bCtrl\+/gi, "⌘")
      .replace(/\bAlt\+/gi, "⌥")
      .replace(/\bShift\+/gi, "⇧")
      .replace(/\bDelete\b/g, "⌫");
  }
  return base.replace(/\bDelete\b/g, tx("Del"));
}

export function matchesShortcutCombo(
  e: KeyboardEvent,
  combo: string | undefined,
  opts?: { ignoreShift?: boolean },
): boolean {
  if (!combo) return false;
  const tokens = combo
    .split("+")
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.length === 0) return false;

  const mainKey = tokens[tokens.length - 1]!;
  const mods = new Set(tokens.slice(0, -1).map((m) => m.toLowerCase()));

  const wantCtrl = mods.has("ctrl") || mods.has("cmd") || mods.has("meta");
  const wantAlt = mods.has("alt");
  const wantShift = mods.has("shift");

  if ((e.ctrlKey || e.metaKey) !== wantCtrl) return false;
  if (e.altKey !== wantAlt) return false;
  if (!opts?.ignoreShift && e.shiftKey !== wantShift) return false;

  if (mainKey.toLowerCase() === "space") {
    return e.code === "Space" || e.key === " ";
  }
  if (mainKey.toLowerCase() === "delete") {
    return e.key === "Delete" || e.key === "Backspace";
  }
  return e.key.toLowerCase() === mainKey.toLowerCase();
}
