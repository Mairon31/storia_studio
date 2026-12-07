import React, { useCallback, useEffect, useState } from "react";
import { Check, Loader2, Package, Plus, RefreshCw, Trash2, Upload } from "lucide-react";
import { InstalledCommunityPack, studioApi } from "../lib/api";
import { pickLocalFiles } from "../lib/mediaPicker";
import { useStudioStore } from "../store/useStudioStore";
import { tx, useUiText } from "../i18n";

export const CommunityPacksSettingsPanel: React.FC = () => {
  useUiText();
  const project = useStudioStore((s) => s.project);
  const selectedSceneId = useStudioStore((s) => s.selectedSceneId);
  const dispatchOps = useStudioStore((s) => s.dispatchOps);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const [packs, setPacks] = useState<InstalledCommunityPack[]>([]);
  const [loading, setLoading] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPacks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await studioApi.listCommunityPacks();
      setPacks(res.packs);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPacks();
  }, [loadPacks]);

  const handleInstallFile = async () => {
    setError(null);
    try {
      const files = await pickLocalFiles({
        title: "Instalar Pack de Comunidad (.storiapack, .tar.gz o .json)",
        filterName: "Packs Storia",
        extensions: ["storiapack", "gz", "tgz", "json"],
        acceptAttr: ".storiapack,.tar.gz,.tgz,.json,application/json,application/gzip",
        multiple: false,
      });
      const file = files[0];
      if (!file) return;

      setInstalling(true);
      const isJson = file.filename.toLowerCase().endsWith(".json");
      let res;
      if (isJson) {
        const rawB64 = file.base64.includes(",") ? file.base64.split(",")[1] ?? "" : file.base64;
        const binStr = atob(rawB64);
        const bytes = Uint8Array.from(binStr, (ch) => ch.charCodeAt(0));
        const jsonText = new TextDecoder("utf-8").decode(bytes);
        const manifest = JSON.parse(jsonText);
        res = await studioApi.installCommunityPack({ manifest });
      } else {
        res = await studioApi.installCommunityPack({ archiveBase64: file.base64 });
      }
      setPacks(res.packs);
      setBusyNotice(tx("Pack \"{{v0}}\" instalado correctamente.", { v0: res.pack.name }));
      window.setTimeout(() => setBusyNotice(null), 2600);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setInstalling(false);
    }
  };

  const handleRemove = async (packId: string) => {
    try {
      const res = await studioApi.deleteCommunityPack(packId);
      setPacks(res.packs);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const applyThemeFromPack = (theme: InstalledCommunityPack["themes"][number]) => {
    const activeScene = project.scenes.find((s) => s.id === selectedSceneId) ?? project.scenes[0];
    if (!activeScene) return;
    const bgLayer = activeScene.layers.find((l) => l.type === "background");
    if (bgLayer) {
      dispatchOps([
        {
          op: "layer.update",
          sceneId: activeScene.id,
          layerId: bgLayer.id,
          patch: {
            color: theme.background,
            gradientTop: theme.gradientTop,
            gradientBottom: theme.gradientBottom,
          },
        },
        {
          op: "subtitle.updateStyle",
          patch: { color: theme.textColor, activeWordColor: theme.accent },
        },
      ]);
      setBusyNotice(tx("Tema \"{{v0}}\" aplicado a la escena actual.", { v0: theme.name }));
      window.setTimeout(() => setBusyNotice(null), 2200);
    }
  };

  const applySubtitlePresetFromPack = (preset: InstalledCommunityPack["subtitlePresets"][number]) => {
    dispatchOps([{ op: "subtitle.updateStyle", patch: preset.patch }]);
    setBusyNotice(tx("Preset de subtítulos \"{{v0}}\" aplicado.", { v0: preset.name }));
    window.setTimeout(() => setBusyNotice(null), 2200);
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[13.5px] font-bold flex items-center gap-1.5 mb-0.5">
            <Package size={14} style={{ color: "var(--accent-primary)" }} />
            {tx("Packs Instalables de Comunidad")}{" "}</h3>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {tx("Importa paquetes")}{" "}<code className="font-mono-code">.storiapack</code> (<code className="font-mono-code">.tar.gz</code>) o <code className="font-mono-code">.json</code> {tx("con nuevos props SVG, temas de color, presets de subtítulos y personajes creados por la comunidad.")}{" "}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button type="button" className="studio-btn !p-1.5" onClick={() => void loadPacks()} title={tx("Recargar")}>
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            type="button"
            disabled={installing}
            onClick={() => void handleInstallFile()}
            className="studio-btn studio-btn-accent !px-3 !py-1.5 !text-[11px]"
          >
            {installing ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
            {tx("Instalar Pack")}{" "}</button>
        </div>
      </div>

      {error && (
        <div
          className="rounded-xl px-3 py-2 text-[11px]"
          style={{ background: "rgba(255,100,112,0.14)", color: "#fecaca" }}
        >
          {error}
        </div>
      )}

      {packs.length === 0 ? (
        <div
          className="rounded-xl p-6 text-center flex flex-col items-center gap-2"
          style={{ background: "var(--glass-hover)", border: "1px dashed var(--border-subtle)" }}
        >
          <Package size={24} style={{ color: "var(--text-muted)" }} />
          <div className="text-[12px] font-medium">{tx("No hay packs de comunidad instalados todavía")}</div>
          <p className="text-[10.5px] max-w-md" style={{ color: "var(--text-muted)" }}>
            {tx("Descarga packs compartidos en Discord o crea un manifiesto")}{" "}<code className="font-mono-code">storia-community-pack-v1</code> {tx("e instálalo en 1 clic.")}{" "}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {packs.map((pack) => (
            <div
              key={pack.id}
              className="rounded-xl p-3 flex flex-col gap-2"
              style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[12.5px] font-bold flex items-center gap-2">
                    <span>{tx(pack.name)}</span>
                    <span className="text-[9.5px] font-mono-code px-1.5 py-0.5 rounded bg-white/10">
                      v{pack.version}
                    </span>
                  </div>
                  <div className="text-[10.5px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                    {tx("Por")}{" "}{pack.author} · {pack.license} · {pack.props.length} {tx("props ·")}{" "}{pack.themes.length} {tx("temas ·")}{" "}
                    {pack.subtitlePresets.length} {tx("presets de subs ·")}{" "}{pack.characters.length} {tx("personajes")}{" "}</div>
                  {pack.description && (
                    <div className="text-[10.5px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {tx(pack.description)}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handleRemove(pack.id)}
                  className="studio-btn !p-1.5 shrink-0"
                  style={{ color: "var(--accent-danger)" }}
                  title={tx("Desinstalar pack")}
                >
                  <Trash2 size={12} />
                </button>
              </div>

              {(pack.themes.length > 0 || pack.subtitlePresets.length > 0) && (
                <div className="flex flex-wrap gap-1.5 pt-1 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                  {pack.themes.map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => applyThemeFromPack(th)}
                      className="studio-btn !py-1 !px-2 !text-[10px]"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ background: th.accent }}
                      />
                      <Plus size={10} /> {tx("Tema:")}{" "}{tx(th.name)}
                    </button>
                  ))}
                  {pack.subtitlePresets.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => applySubtitlePresetFromPack(sp)}
                      className="studio-btn !py-1 !px-2 !text-[10px]"
                    >
                      <Check size={10} /> {tx("Subs:")}{" "}{tx(sp.name)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
