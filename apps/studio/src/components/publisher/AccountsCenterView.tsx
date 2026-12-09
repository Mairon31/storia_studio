import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  KeyRound,
  Link2,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Unlink,
  Zap,
} from "lucide-react";
import {
  BRIDGE_PROVIDER_CAPABILITIES,
  PLATFORM_CAPABILITIES,
  PUBLISH_BRIDGE_PROVIDER_LIST,
  PublishBridgeProvider,
  SOCIAL_PLATFORM_LIST,
  SocialPlatform,
} from "@storia/schema";
import { publisherApi } from "../../lib/publisherApi";
import { usePublisherStore } from "../../store/usePublisherStore";
import { useStudioStore } from "../../store/useStudioStore";
import { tx, useUiText } from "../../i18n";

const DEV_PORTAL_LINKS: Record<SocialPlatform, { label: string; url: string }> = {
  youtube_shorts: { label: "Google Cloud Console", url: "https://console.cloud.google.com/apis/credentials" },
  tiktok: { label: "TikTok for Developers", url: "https://developers.tiktok.com/apps" },
  instagram_reels: { label: "Meta for Developers", url: "https://developers.facebook.com/apps" },
  facebook_reels: { label: "Meta for Developers", url: "https://developers.facebook.com/apps" },
  x_video: { label: "X Developer Portal", url: "https://developer.x.com/en/portal/dashboard" },
  linkedin_video: { label: "LinkedIn Developers", url: "https://www.linkedin.com/developers/apps" },
  pinterest_video: { label: "Pinterest Developers", url: "https://developers.pinterest.com/apps" },
};

export const AccountsCenterView: React.FC = () => {
  useUiText();
  const accounts = usePublisherStore((s) => s.accounts);
  const oauthApps = usePublisherStore((s) => s.oauthApps);
  const bridges = usePublisherStore((s) => s.bridges);
  const refreshAccounts = usePublisherStore((s) => s.refreshAccounts);
  const setBusyNotice = useStudioStore((s) => s.setBusyNotice);

  const [integrationTab, setIntegrationTab] = useState<"bridges" | "native">("bridges");
  const [selectedBridge, setSelectedBridge] = useState<PublishBridgeProvider>("publer");
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>("youtube_shorts");

  // Bridge config form state
  const [bridgeApiKey, setBridgeApiKey] = useState("");
  const [bridgeWorkspaceId, setBridgeWorkspaceId] = useState("");
  const [bridgeOrgId, setBridgeOrgId] = useState("");
  const [bridgeUserId, setBridgeUserId] = useState("");
  const [bridgeBlogId, setBridgeBlogId] = useState("");

  // Native OAuth app & manual/sandbox state
  const [oauthClientId, setOauthClientId] = useState("");
  const [oauthClientSecret, setOauthClientSecret] = useState("");
  const [showAdvancedManual, setShowAdvancedManual] = useState(false);
  const [connectionMode, setConnectionMode] = useState<"oauth" | "sandbox">("oauth");
  const [displayName, setDisplayName] = useState("");
  const [handle, setHandle] = useState("");
  const [manualAccessToken, setManualAccessToken] = useState("");
  const [manualRefreshToken, setManualRefreshToken] = useState("");
  const [dailyLimit, setDailyLimit] = useState(10);

  const [busy, setBusy] = useState(false);
  const [validatingAll, setValidatingAll] = useState(false);
  const [accountSearch, setAccountSearch] = useState("");
  const [accountFilter, setAccountFilter] = useState<"all" | "connected" | "attention">("all");
  const [copiedRedirect, setCopiedRedirect] = useState(false);

  useEffect(() => {
    void refreshAccounts().catch(() => {});
  }, [refreshAccounts]);

  // Listen for OAuth popup completion postMessage
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data && typeof e.data === "object" && (e.data as { type?: string }).type === "storia-oauth-complete") {
        void refreshAccounts().catch(() => {});
        setBusyNotice(tx("Cuenta conectada correctamente con OAuth 2.0."));
        window.setTimeout(() => setBusyNotice(null), 3200);
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [refreshAccounts, setBusyNotice]);

  useEffect(() => {
    setDailyLimit(PLATFORM_CAPABILITIES[selectedPlatform].dailyPostLimitDefault);
  }, [selectedPlatform]);

  useEffect(() => {
    const status = bridges.find((b) => b.provider === selectedBridge);
    setBridgeApiKey("");
    setBridgeWorkspaceId(status?.workspaceId ?? "");
    setBridgeOrgId(status?.organizationId ?? "");
    setBridgeUserId(status?.userId ?? "");
    setBridgeBlogId(status?.blogId ?? "");
  }, [selectedBridge, bridges]);

  const flash = (msg: string) => {
    setBusyNotice(msg);
    window.setTimeout(() => setBusyNotice(null), 3600);
  };

  // --- Bridge Handlers (Publer / Buffer / Metricool) ---
  const handleSaveAndSyncBridge = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = bridges.find((b) => b.provider === selectedBridge);
    if (!bridgeApiKey.trim() && !existing?.configured) {
      flash(tx("Ingresa tu API Key para conectar {{v0}}.", { v0: BRIDGE_PROVIDER_CAPABILITIES[selectedBridge].label }));
      return;
    }
    setBusy(true);
    try {
      const res = await publisherApi.saveBridgeConfig(selectedBridge, {
        apiKey: bridgeApiKey.trim() || undefined,
        workspaceId: selectedBridge === "publer" ? bridgeWorkspaceId.trim() || null : undefined,
        organizationId: selectedBridge === "buffer" ? bridgeOrgId.trim() || null : undefined,
        userId: selectedBridge === "metricool" ? bridgeUserId.trim() || null : undefined,
        blogId: selectedBridge === "metricool" ? bridgeBlogId.trim() || null : undefined,
        syncImmediately: true,
      });
      setBridgeApiKey("");
      await refreshAccounts();
      if (res.syncError) {
        flash(tx("Clave guardada, pero la sincronización falló: {{v0}}", { v0: res.syncError }));
      } else {
        flash(
          tx("{{v0}} conectado — {{v1}} cuentas sincronizadas.", {
            v0: BRIDGE_PROVIDER_CAPABILITIES[selectedBridge].label,
            v1: res.imported?.length ?? 0,
          }),
        );
      }
    } catch (err) {
      flash(tx("Error al guardar integración: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setBusy(false);
    }
  };

  const handleSyncBridgeNow = async (provider: PublishBridgeProvider) => {
    setBusy(true);
    try {
      const res = await publisherApi.syncBridgeAccounts(provider);
      await refreshAccounts();
      flash(
        tx("{{v0}} sincronizado: {{v1}} cuentas listas para publicar.", {
          v0: BRIDGE_PROVIDER_CAPABILITIES[provider].label,
          v1: res.imported.length,
        }),
      );
    } catch (err) {
      flash(tx("Error al sincronizar: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnectBridge = async (provider: PublishBridgeProvider) => {
    setBusy(true);
    try {
      const res = await publisherApi.disconnectBridge(provider, false);
      await refreshAccounts();
      flash(
        tx("{{v0}} desconectado ({{v1}} cuentas eliminadas y API Key borrada).", {
          v0: BRIDGE_PROVIDER_CAPABILITIES[provider].label,
          v1: res.removedAccounts,
        }),
      );
    } catch (err) {
      flash(tx("Disconnect failed: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setBusy(false);
    }
  };

  // --- Native OAuth Handlers ---
  const handleSaveOAuthApp = async () => {
    if (!oauthClientId.trim()) {
      flash(tx("Enter your OAuth Client ID first."));
      return;
    }
    setBusy(true);
    try {
      await publisherApi.saveOAuthApp({
        platform: selectedPlatform,
        clientId: oauthClientId.trim(),
        clientSecret: oauthClientSecret.trim() || undefined,
      });
      setOauthClientId("");
      setOauthClientSecret("");
      await refreshAccounts();
      flash(tx("Saved encrypted OAuth2 app credentials for {{v0}}.", { v0: PLATFORM_CAPABILITIES[selectedPlatform].label }));
    } catch (err) {
      flash(tx("Failed saving OAuth app: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setBusy(false);
    }
  };

  const handleLaunchOAuthBrowser = async (platform: SocialPlatform) => {
    setBusy(true);
    try {
      const res = await publisherApi.startOAuth(platform, `${window.location.origin}/api/publisher/oauth/callback`);
      if (!res.oauthAppConfigured || !res.authUrl) {
        flash(
          tx("Configure Client ID & Secret for {{v0}} first (Redirect URI: {{v1}}).", {
            v0: PLATFORM_CAPABILITIES[platform].label,
            v1: res.redirectUri,
          }),
        );
        return;
      }
      window.open(res.authUrl, "storia_oauth_popup", "width=620,height=740,noopener=no");
      flash(tx("Autoriza tu cuenta de {{v0}} en la ventana emergente.", { v0: PLATFORM_CAPABILITIES[platform].label }));
    } catch (err) {
      flash(tx("OAuth error: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setBusy(false);
    }
  };

  const handleConnectAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      flash(tx("Enter a channel or account display name."));
      return;
    }
    setBusy(true);
    try {
      const res = await publisherApi.connectAccount({
        platform: selectedPlatform,
        displayName: displayName.trim(),
        handle: handle.trim() || undefined,
        connectionMode,
        accessToken: connectionMode === "oauth" && manualAccessToken.trim() ? manualAccessToken.trim() : undefined,
        refreshToken: connectionMode === "oauth" && manualRefreshToken.trim() ? manualRefreshToken.trim() : undefined,
        dailyPostLimit: dailyLimit,
      });
      setDisplayName("");
      setHandle("");
      setManualAccessToken("");
      setManualRefreshToken("");
      await refreshAccounts();
      flash(tx("Connected {{v0}} ({{v1}}).", { v0: res.account.displayName, v1: res.account.capabilities.label }));
    } catch (err) {
      flash(tx("Connection failed: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setBusy(false);
    }
  };

  const handleValidate = async (accountId: string) => {
    setBusy(true);
    try {
      const res = await publisherApi.validateAccount(accountId);
      await refreshAccounts();
      flash(tx("Session validated: {{v0}} ({{v1}}).", { v0: res.account.displayName, v1: res.account.status }));
    } catch (err) {
      flash(tx("Validation failed: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async (accountId: string, name: string) => {
    setBusy(true);
    try {
      await publisherApi.disconnectAccount(accountId);
      await refreshAccounts();
      flash(tx("Disconnected {{v0}} and wiped encrypted tokens.", { v0: name }));
    } catch (err) {
      flash(tx("Disconnect failed: {{v0}}", { v0: err instanceof Error ? err.message : String(err) }));
    } finally {
      setBusy(false);
    }
  };

  const copyRedirectUri = () => {
    const uri = `${window.location.origin}/api/publisher/oauth/callback`;
    void navigator.clipboard?.writeText(uri).catch(() => {});
    setCopiedRedirect(true);
    window.setTimeout(() => setCopiedRedirect(false), 1800);
  };

  const handleValidateAll = async () => {
    if (accounts.length === 0) return;
    setValidatingAll(true);
    try {
      const results = await Promise.allSettled(accounts.map((a) => publisherApi.validateAccount(a.id)));
      const ok = results.filter((r) => r.status === "fulfilled" && r.value.account.status === "connected").length;
      const failed = accounts.length - ok;
      await refreshAccounts();
      flash(tx("Validación completada: {{v0}} conectadas, {{v1}} requieren atención.", { v0: ok, v1: failed }));
    } finally {
      setValidatingAll(false);
    }
  };

  const healthStats = useMemo(() => {
    const connected = accounts.filter((a) => a.status === "connected").length;
    const autoRefresh = accounts.filter((a) => !a.bridgeProvider && a.connectionMode === "oauth" && a.status === "connected").length;
    const attention = accounts.filter((a) => ["expired", "expiring_soon", "revoked", "error"].includes(a.status)).length;
    const quotaUsed = accounts.reduce((sum, a) => sum + a.dailyPostsUsed, 0);
    const quotaLimit = accounts.reduce((sum, a) => sum + a.dailyPostLimit, 0);
    const quotaPct = quotaLimit > 0 ? Math.min(100, Math.round((quotaUsed / quotaLimit) * 100)) : 0;
    return { connected, autoRefresh, attention, quotaUsed, quotaLimit, quotaPct };
  }, [accounts]);

  const filteredAccounts = useMemo(() => {
    const needle = accountSearch.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (accountFilter === "connected" && acc.status !== "connected") return false;
      if (accountFilter === "attention" && acc.status === "connected") return false;
      if (!needle) return true;
      return `${acc.displayName} ${acc.handle ?? ""} ${acc.capabilities.label} ${acc.bridgeProvider ?? acc.connectionMode}`
        .toLowerCase()
        .includes(needle);
    });
  }, [accounts, accountSearch, accountFilter]);

  const caps = PLATFORM_CAPABILITIES[selectedPlatform];
  const appCfg = oauthApps[selectedPlatform];
  const devPortal = DEV_PORTAL_LINKS[selectedPlatform];
  const activeBridgeCaps = BRIDGE_PROVIDER_CAPABILITIES[selectedBridge];
  const activeBridgeStatus = bridges.find((b) => b.provider === selectedBridge);
  const redirectUri = `${window.location.origin}/api/publisher/oauth/callback`;

  return (
    <main className="studio-workspace-container flex flex-col gap-6 sm:gap-7">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="studio-eyebrow">{tx("OAuth 2.0 · Auto-Refresh")}</span>
          <h1 className="text-[26px] font-semibold tracking-[-0.025em] leading-tight">
            {tx("Social Account Center")}
          </h1>
          <p className="text-[12.5px] max-w-[68ch]" style={{ color: "var(--text-muted)" }}>
            {tx("Connect multiple YouTube channels, TikTok creators, Instagram Reels accounts, Facebook Pages, X, LinkedIn, and Pinterest profiles.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="text-[10.5px] font-mono-code px-2.5 py-1.5 rounded-lg flex items-center gap-1.5"
            style={{ background: "var(--glass-surface)", color: "var(--text-secondary)", border: "1px solid var(--border-subtle)" }}
          >
            <Shield size={11} style={{ color: "var(--accent-teal)" }} /> {tx("AES-256-GCM Vault Active")}
          </span>
          {accounts.length > 0 && (
            <button
              type="button"
              disabled={busy || validatingAll}
              className="studio-btn !py-1.5 !px-3 !text-[11.5px]"
              style={{ borderColor: "var(--border-subtle)" }}
              onClick={() => void handleValidateAll()}
            >
              <CheckCircle2 size={12} style={{ color: "var(--accent-teal)" }} className={validatingAll ? "animate-pulse" : ""} />
              {tx("Validate All")}
            </button>
          )}
          <button
            type="button"
            className="studio-btn !py-1.5 !px-3 !text-[11.5px]"
            style={{ borderColor: "var(--border-subtle)" }}
            onClick={() => void refreshAccounts()}
          >
            <RefreshCw size={12} /> {tx("Refresh")}
          </button>
        </div>
      </section>

      {/* Account Health KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="studio-kpi-card">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("Conectadas")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight" style={{ color: "var(--accent-teal)" }}>
            {healthStats.connected}
            <span className="text-[12px] font-normal ml-1" style={{ color: "var(--text-muted)" }}>/{accounts.length}</span>
          </div>
        </div>
        <div className="studio-kpi-card">
          <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{tx("Auto-renovación OAuth")}</span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight">
            {healthStats.autoRefresh}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAccountFilter((f) => (f === "attention" ? "all" : "attention"))}
          className="studio-kpi-card text-left cursor-pointer transition-colors"
          style={{ borderColor: accountFilter === "attention" ? "#fbbf24" : undefined }}
        >
          <span className="text-[11px] flex items-center justify-between" style={{ color: "var(--text-muted)" }}>
            <span>{tx("Requieren atención")}</span>
            {healthStats.attention > 0 && <AlertTriangle size={12} className="text-amber-300" />}
          </span>
          <div className="text-[22px] font-semibold font-mono-code tabular-nums tracking-tight" style={{ color: healthStats.attention > 0 ? "#fde047" : undefined }}>
            {healthStats.attention}
          </div>
        </button>
        <div className="studio-kpi-card">
          <div className="flex items-center justify-between text-[11px]" style={{ color: "var(--text-muted)" }}>
            <span>{tx("Cuota diaria usada")}</span>
            <span className="font-mono-code tabular-nums text-[10px]">{healthStats.quotaPct}%</span>
          </div>
          <div className="text-[20px] font-semibold font-mono-code tabular-nums tracking-tight">
            {healthStats.quotaUsed}
            <span className="text-[12px] font-normal ml-1" style={{ color: "var(--text-muted)" }}>/{healthStats.quotaLimit}</span>
          </div>
          <div className="h-1 rounded-full bg-black/35 overflow-hidden mt-1">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${healthStats.quotaPct}%`, background: healthStats.quotaPct >= 90 ? "#f87171" : "var(--accent-primary)" }}
            />
          </div>
        </div>
      </section>

      {/* Integration Mode Switcher: Multi-Platform Bridges vs Native Direct OAuth 2.0 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center p-1 rounded-xl"
          style={{ background: "var(--glass-surface)", border: "1px solid var(--border-subtle)" }}
        >
          <button
            type="button"
            onClick={() => setIntegrationTab("bridges")}
            className="px-3.5 py-1.5 rounded-lg text-[12px] font-medium flex items-center gap-2 cursor-pointer transition-colors"
            style={{
              background: integrationTab === "bridges" ? "var(--glass-active)" : "transparent",
              color: integrationTab === "bridges" ? "var(--text-primary)" : "var(--text-muted)",
            }}
          >
            <Zap size={13} style={{ color: integrationTab === "bridges" ? "var(--accent-primary)" : undefined }} />
            <span>{tx("Publer · Buffer · Metricool")}</span>
          </button>
          <button
            type="button"
            onClick={() => setIntegrationTab("native")}
            className="px-3.5 py-1.5 rounded-lg text-[12px] font-medium flex items-center gap-2 cursor-pointer transition-colors"
            style={{
              background: integrationTab === "native" ? "var(--glass-active)" : "transparent",
              color: integrationTab === "native" ? "var(--text-primary)" : "var(--text-muted)",
            }}
          >
            <Link2 size={13} style={{ color: integrationTab === "native" ? "var(--accent-primary)" : undefined }} />
            <span>{tx("Native Direct OAuth 2.0")}</span>
          </button>
        </div>

        <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          {integrationTab === "bridges"
            ? tx("Conecta 1 API Key para publicar en todas tus redes sin aprobar apps individuales.")
            : tx("Publicación directa a las APIs oficiales de YouTube, TikTok, Meta, X, LinkedIn y Pinterest.")}
        </span>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT COLUMN: Bridge Config OR Native Direct OAuth */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {integrationTab === "bridges" ? (
            <>
              {/* 3 Third-Party Hub Selector Cards */}
              <div className="grid grid-cols-3 gap-2">
                {PUBLISH_BRIDGE_PROVIDER_LIST.map((prov) => {
                  const info = BRIDGE_PROVIDER_CAPABILITIES[prov];
                  const st = bridges.find((b) => b.provider === prov);
                  const active = selectedBridge === prov;
                  return (
                    <button
                      key={prov}
                      type="button"
                      onClick={() => setSelectedBridge(prov)}
                      className="rounded-xl p-3 text-left transition-colors cursor-pointer hover:bg-white/[0.04]"
                      style={{
                        background: active ? "var(--glass-active)" : "var(--glass-surface)",
                        border: `1px solid ${active ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            background:
                              st?.status === "error"
                                ? "#f87171"
                                : st?.configured
                                  ? "#34d399"
                                  : "var(--text-muted)",
                          }}
                        />
                        <span className="text-[9.5px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
                          {st?.syncedAccountsCount ?? 0}
                        </span>
                      </div>
                      <div className="text-[12px] font-medium mt-2 truncate">{info.label.replace(/ API| GraphQL API/, "")}</div>
                      <div className="text-[9.5px] truncate mt-0.5" style={{ color: "var(--text-muted)" }}>
                        {info.uploadMethod === "direct_binary" ? tx("Direct MP4") : tx("HTTPS Tunnel")}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Bridge Configuration Form */}
              <form onSubmit={(e) => void handleSaveAndSyncBridge(e)} className="studio-panel p-5 flex flex-col gap-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-[13.5px] font-semibold">{activeBridgeCaps.label}</h2>
                    <p className="text-[11px] mt-0.5 leading-snug" style={{ color: "var(--text-muted)" }}>
                      {tx(activeBridgeCaps.tagline)}
                    </p>
                  </div>
                  <a
                    href={activeBridgeCaps.apiSettingsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="studio-btn !py-1 !px-2 !text-[10.5px] shrink-0"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    {tx("Get API Key")} <ExternalLink size={10} />
                  </a>
                </div>

                {activeBridgeStatus?.configured && (
                  <div
                    className="rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                    style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.22)" }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                      <span className="truncate">
                        {tx("Key:")}{" "}
                        <code className="font-mono-code">{activeBridgeStatus.apiKeyPreview}</code> ·{" "}
                        {activeBridgeStatus.syncedAccountsCount} {tx("linked")}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleSyncBridgeNow(selectedBridge)}
                        className="studio-btn !py-1 !px-2 !text-[10px]"
                      >
                        <RefreshCw size={10} /> {tx("Sync")}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDisconnectBridge(selectedBridge)}
                        className="studio-btn !p-1"
                        style={{ color: "#f87171" }}
                        title={tx("Disconnect")}
                      >
                        <Unlink size={11} />
                      </button>
                    </div>
                  </div>
                )}

                {activeBridgeStatus?.lastError && (
                  <div className="rounded-lg px-3 py-2 text-[10.5px] font-mono-code text-rose-300 bg-rose-500/10 border border-rose-500/25">
                    {activeBridgeStatus.lastError}
                  </div>
                )}

                <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {selectedBridge === "metricool" ? tx("Metricool X-Mc-Auth Token") : tx("API Key (AES-256-GCM)")}
                  <input
                    type="password"
                    className="studio-input font-mono-code !py-2"
                    placeholder={
                      activeBridgeStatus?.configured
                        ? tx("Leave empty to keep saved key")
                        : selectedBridge === "publer"
                          ? "publer_api_..."
                          : selectedBridge === "buffer"
                            ? "buffer_personal_token..."
                            : "mc_user_token..."
                    }
                    value={bridgeApiKey}
                    onChange={(e) => setBridgeApiKey(e.target.value)}
                  />
                </label>

                {selectedBridge === "publer" && (
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Publer Workspace ID (optional — auto-detected)")}
                    <input
                      className="studio-input font-mono-code !py-1.5"
                      placeholder="67c9630bedeb..."
                      value={bridgeWorkspaceId}
                      onChange={(e) => setBridgeWorkspaceId(e.target.value)}
                    />
                  </label>
                )}

                {selectedBridge === "buffer" && (
                  <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {tx("Buffer Organization ID (optional — auto-detected)")}
                    <input
                      className="studio-input font-mono-code !py-1.5"
                      placeholder="org_..."
                      value={bridgeOrgId}
                      onChange={(e) => setBridgeOrgId(e.target.value)}
                    />
                  </label>
                )}

                {selectedBridge === "metricool" && (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                      {tx("Metricool User ID")}
                      <input
                        className="studio-input font-mono-code !py-1.5"
                        placeholder="123456"
                        value={bridgeUserId}
                        onChange={(e) => setBridgeUserId(e.target.value)}
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                      {tx("Blog / Brand ID (optional)")}
                      <input
                        className="studio-input font-mono-code !py-1.5"
                        placeholder="987654"
                        value={bridgeBlogId}
                        onChange={(e) => setBridgeBlogId(e.target.value)}
                      />
                    </label>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                    {activeBridgeCaps.requiresTunnelForVideo
                      ? tx("Uses Storia Cloudflare Tunnel to deliver MP4.")
                      : tx("Uploads rendered MP4 directly from your PC.")}
                  </span>
                  <button
                    type="submit"
                    disabled={busy}
                    className="studio-btn studio-btn-accent !py-2 !px-4 !text-[11.5px] shrink-0"
                  >
                    <Check size={12} /> {tx("Save & Sync Accounts")}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <>
              {/* Native Direct Platform Picker */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {SOCIAL_PLATFORM_LIST.map((p) => {
                  const info = PLATFORM_CAPABILITIES[p];
                  const count = accounts.filter((a) => a.platform === p && !a.bridgeProvider).length;
                  const active = selectedPlatform === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSelectedPlatform(p)}
                      className="rounded-xl p-2.5 text-left transition-colors cursor-pointer hover:bg-white/[0.04]"
                      style={{
                        background: active ? "var(--glass-active)" : "var(--glass-surface)",
                        border: `1px solid ${active ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="w-2 h-2 rounded-full" style={{ background: info.accentColor }} />
                        <span className="text-[9.5px] font-mono-code tabular-nums" style={{ color: count > 0 ? "var(--accent-teal)" : "var(--text-muted)" }}>
                          {count}
                        </span>
                      </div>
                      <div className="text-[11.5px] font-medium mt-1.5 truncate">{tx(info.shortLabel)}</div>
                    </button>
                  );
                })}
              </div>

              {/* Native OAuth 2.0 App Setup Card */}
              <div className="studio-panel p-5 flex flex-col gap-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-[13.5px] font-semibold flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ background: caps.accentColor }} />
                      {tx("Connect")}{" "}{tx(caps.label)}
                    </h2>
                    <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {appCfg?.configured
                        ? tx("OAuth 2.0 App configured — click Authorize to import channels.")
                        : tx("Add your OAuth 2.0 Client ID & Secret once to connect real channels.")}
                    </p>
                  </div>
                  <a
                    href={devPortal.url}
                    target="_blank"
                    rel="noreferrer"
                    className="studio-btn !py-1 !px-2 !text-[10.5px] shrink-0"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    {devPortal.label} <ExternalLink size={10} />
                  </a>
                </div>

                {/* Copyable Redirect URI */}
                <div
                  className="rounded-lg px-2.5 py-2 flex items-center justify-between gap-2 text-[10.5px]"
                  style={{ background: "rgba(0,0,0,0.24)", border: "1px solid var(--border-subtle)" }}
                >
                  <div className="min-w-0 truncate font-mono-code" style={{ color: "var(--text-secondary)" }}>
                    <span style={{ color: "var(--text-muted)" }}>{tx("Redirect URI:")}</span> {redirectUri}
                  </div>
                  <button
                    type="button"
                    onClick={copyRedirectUri}
                    className="studio-btn !py-0.5 !px-2 !text-[10px] shrink-0"
                  >
                    {copiedRedirect ? <Check size={10} /> : <Copy size={10} />}
                    {copiedRedirect ? tx("Copied") : tx("Copy")}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    className="studio-input font-mono-code !text-[11px] !py-1.5"
                    placeholder={selectedPlatform === "tiktok" ? tx("Client Key") : tx("Client ID / App Key")}
                    value={oauthClientId}
                    onChange={(e) => setOauthClientId(e.target.value)}
                  />
                  <input
                    type="password"
                    className="studio-input font-mono-code !text-[11px] !py-1.5"
                    placeholder={tx("Client Secret (AES-256-GCM)")}
                    value={oauthClientSecret}
                    onChange={(e) => setOauthClientSecret(e.target.value)}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleSaveOAuthApp()}
                    className="studio-btn !py-1.5 !px-3 !text-[11.5px]"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <KeyRound size={12} /> {tx("Save App Credentials")}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleLaunchOAuthBrowser(selectedPlatform)}
                    className="studio-btn studio-btn-accent !py-1.5 !px-3.5 !text-[11.5px]"
                  >
                    <ExternalLink size={12} /> {tx("Authorize in Browser")}
                  </button>
                </div>

                <div
                  className="rounded-lg px-2.5 py-2 text-[10px] leading-snug"
                  style={{ background: "rgba(0,0,0,0.2)", color: "var(--text-muted)" }}
                >
                  <strong>{tx("Platform Limits (")}{tx(caps.label)}):</strong> {tx("Aspect ratios")}{" "}
                  <code className="font-mono-code">{caps.supportedAspectRatios.join(", ")}</code> · {tx("Max")}{" "}
                  <code className="font-mono-code">{caps.maxDurationSec}s</code> ·{" "}
                  <code className="font-mono-code">{caps.maxFileSizeMb} {tx("MB")}</code>.
                </div>

                {/* Discreet expandable Manual Token / Sandbox fallback */}
                <div className="pt-1 border-t" style={{ borderColor: "var(--border-subtle)" }}>
                  <button
                    type="button"
                    onClick={() => setShowAdvancedManual((v) => !v)}
                    className="flex items-center gap-1.5 text-[11px] cursor-pointer"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {showAdvancedManual ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                    {tx("Manual Access Token / Local Sandbox")}
                  </button>

                  {showAdvancedManual && (
                    <form onSubmit={(e) => void handleConnectAccount(e)} className="mt-3 flex flex-col gap-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setConnectionMode("oauth")}
                          className="rounded-lg p-2 text-left text-[11px] cursor-pointer"
                          style={{
                            background: connectionMode === "oauth" ? "var(--glass-active)" : "var(--glass-hover)",
                            border: `1px solid ${connectionMode === "oauth" ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                          }}
                        >
                          <div className="font-medium">{tx("Live OAuth2 Token")}</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConnectionMode("sandbox")}
                          className="rounded-lg p-2 text-left text-[11px] cursor-pointer"
                          style={{
                            background: connectionMode === "sandbox" ? "var(--glass-active)" : "var(--glass-hover)",
                            border: `1px solid ${connectionMode === "sandbox" ? "var(--accent-teal)" : "var(--border-subtle)"}`,
                          }}
                        >
                          <div className="font-medium">{tx("Local Sandbox Profile")}</div>
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          className="studio-input !text-[11px]"
                          placeholder={tx("Channel / Account Name")}
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                        />
                        <input
                          className="studio-input font-mono-code !text-[11px]"
                          placeholder="@handle"
                          value={handle}
                          onChange={(e) => setHandle(e.target.value)}
                        />
                      </div>

                      {connectionMode === "oauth" && (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="password"
                            className="studio-input font-mono-code !text-[11px]"
                            placeholder={tx("OAuth Access Token")}
                            value={manualAccessToken}
                            onChange={(e) => setManualAccessToken(e.target.value)}
                          />
                          <input
                            type="password"
                            className="studio-input font-mono-code !text-[11px]"
                            placeholder={tx("Refresh Token (optional)")}
                            value={manualRefreshToken}
                            onChange={(e) => setManualRefreshToken(e.target.value)}
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                          {tx("Daily Post Limit")}
                          <input
                            type="number"
                            min={1}
                            max={100}
                            className="studio-input font-mono-code !w-16"
                            value={dailyLimit}
                            onChange={(e) => setDailyLimit(Number(e.target.value) || caps.dailyPostLimitDefault)}
                          />
                        </label>
                        <button
                          type="submit"
                          disabled={busy}
                          className="studio-btn studio-btn-accent !py-1.5 !px-3 !text-[11px]"
                        >
                          <Plus size={12} /> {tx("Connect")}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Connected Accounts Dashboard */}
        <section className="lg:col-span-7 studio-panel p-5 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[13.5px] font-semibold">
              {tx("Connected Accounts (")}{filteredAccounts.length}{accounts.length !== filteredAccounts.length ? `/${accounts.length}` : ""})
            </h2>
            <span className="text-[10.5px]" style={{ color: "var(--text-muted)" }}>
              {tx("Tokens encrypted with AES-256-GCM · Auto-refreshed before publish")}
            </span>
          </div>

          {accounts.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
                <input
                  type="text"
                  value={accountSearch}
                  onChange={(e) => setAccountSearch(e.target.value)}
                  placeholder={tx("Buscar cuenta, @usuario o red...")}
                  className="studio-input !pl-8 !py-1.5 !text-[11px] w-full"
                />
              </div>
              <div className="flex items-center gap-1 text-[10.5px]">
                {(
                  [
                    { id: "all", label: "Todas", count: accounts.length },
                    { id: "connected", label: "Conectadas", count: healthStats.connected },
                    { id: "attention", label: "Atención", count: healthStats.attention },
                  ] as const
                ).map((chip) => {
                  const active = accountFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setAccountFilter(chip.id)}
                      className="px-2 py-1 rounded-lg cursor-pointer inline-flex items-center gap-1 transition-colors"
                      style={{
                        background: active ? "var(--glass-active)" : "var(--glass-hover)",
                        color: active ? "var(--text-primary)" : "var(--text-muted)",
                        border: `1px solid ${active ? "var(--accent-primary)" : "var(--border-subtle)"}`,
                      }}
                    >
                      <span>{tx(chip.label)}</span>
                      <span className="font-mono-code tabular-nums text-[9.5px] opacity-75">{chip.count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {accounts.length === 0 ? (
            <div
              className="rounded-xl p-10 text-center text-[12px] flex flex-col items-center gap-2"
              style={{ background: "rgba(0,0,0,0.18)", border: "1px dashed var(--border-subtle)", color: "var(--text-muted)" }}
            >
              <div>{tx("No social accounts connected yet. Pick a platform above to connect a YouTube channel, TikTok account, Instagram Reels profile, or Facebook Page.")}</div>
            </div>
          ) : filteredAccounts.length === 0 ? (
            <div
              className="rounded-xl p-8 text-center text-[11.5px]"
              style={{ background: "rgba(0,0,0,0.14)", border: "1px dashed var(--border-subtle)", color: "var(--text-muted)" }}
            >
              {tx("No hay cuentas que coincidan con el filtro.")}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {filteredAccounts.map((acc) => {
                const quotaPct = Math.min(100, Math.round((acc.dailyPostsUsed / Math.max(1, acc.dailyPostLimit)) * 100));
                const isOk = acc.status === "connected";
                const isWarn = acc.status === "expiring_soon";
                const modeLabel = acc.bridgeProvider
                  ? acc.bridgeProvider
                  : acc.connectionMode === "oauth"
                    ? "oauth"
                    : "sandbox";

                return (
                  <div
                    key={acc.id}
                    className="rounded-xl p-3.5 flex flex-col gap-2.5"
                    style={{ background: "var(--glass-hover)", border: "1px solid var(--border-subtle)" }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {acc.avatarUrl ? (
                          <img
                            src={acc.avatarUrl}
                            alt={acc.displayName}
                            className="w-8 h-8 rounded-lg object-cover shrink-0 ring-1 ring-white/10"
                          />
                        ) : (
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[10.5px] shrink-0"
                            style={{
                              background: `${acc.capabilities.accentColor}1c`,
                              color: acc.capabilities.accentColor,
                              border: `1px solid ${acc.capabilities.accentColor}44`,
                            }}
                          >
                            {acc.capabilities.shortLabel.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[12.5px] font-medium truncate">{acc.displayName}</span>
                            {acc.handle && (
                              <span className="text-[10.5px] font-mono-code" style={{ color: "var(--text-muted)" }}>
                                {acc.handle}
                              </span>
                            )}
                            <span
                              className="text-[9px] font-mono-code px-1.5 py-0.5 rounded uppercase"
                              style={{
                                background: acc.bridgeProvider
                                  ? "rgba(76,230,200,0.14)"
                                  : acc.connectionMode === "oauth"
                                    ? "var(--glass-active)"
                                    : "rgba(255,255,255,0.08)",
                                color: acc.bridgeProvider
                                  ? "var(--accent-teal)"
                                  : acc.connectionMode === "oauth"
                                    ? "var(--accent-primary)"
                                    : "var(--text-muted)",
                              }}
                            >
                              {modeLabel}
                            </span>
                            {!acc.bridgeProvider && acc.connectionMode === "oauth" && isOk && (
                              <span
                                className="text-[9px] font-mono-code px-1.5 py-0.5 rounded"
                                style={{ background: "rgba(76,230,200,0.12)", color: "var(--accent-teal)" }}
                              >
                                {tx("auto-refresh")}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] flex flex-wrap items-center gap-2.5 mt-0.5" style={{ color: "var(--text-muted)" }}>
                            <span>{tx(acc.capabilities.label)}</span>
                            <span>
                              <Clock size={9} className="inline mr-0.5" />
                              {tx("Expires:")}{" "}
                              {acc.tokenExpiresAt
                                ? new Date(acc.tokenExpiresAt).toLocaleString(undefined, {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  })
                                : tx("Never")}
                            </span>
                            <span>
                              {tx("Last publish:")}{" "}
                              {acc.lastPublishedAt ? new Date(acc.lastPublishedAt).toLocaleString() : tx("None yet")}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className="text-[10px] font-mono-code px-2 py-0.5 rounded-md flex items-center gap-1"
                          style={{
                            background: isOk
                              ? "rgba(52,211,153,0.14)"
                              : isWarn
                                ? "rgba(250,204,21,0.14)"
                                : "rgba(248,113,113,0.14)",
                            color: isOk ? "#6ee7b7" : isWarn ? "#fde047" : "#fca5a5",
                          }}
                        >
                          {isOk ? <CheckCircle2 size={10} /> : <AlertTriangle size={10} />}
                          {tx(acc.status)}
                        </span>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleValidate(acc.id)}
                          className="studio-btn !py-1 !px-2 !text-[10px]"
                          style={{ borderColor: "var(--border-subtle)" }}
                          title={tx("Validate OAuth session & refresh token")}
                        >
                          <RefreshCw size={10} /> {tx("Validate")}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleDisconnect(acc.id, acc.displayName)}
                          className="studio-btn !py-1 !px-2 !text-[10px]"
                          style={{ color: "#f87171", borderColor: "rgba(248,113,113,0.3)" }}
                          title={tx("Disconnect account")}
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-[10px] font-mono-code tabular-nums" style={{ color: "var(--text-muted)" }}>
                      <div className="flex-1 flex items-center gap-2">
                        <span className="shrink-0 font-sans">
                          {tx("Daily quota:")}{" "}
                          <strong style={{ color: "var(--text-primary)" }}>
                            {acc.dailyPostsUsed}/{acc.dailyPostLimit}
                          </strong>
                        </span>
                        <div className="flex-1 h-1 rounded-full bg-black/35 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${quotaPct}%`,
                              background: quotaPct >= 90 ? "#f87171" : "var(--accent-primary)",
                            }}
                          />
                        </div>
                      </div>
                      <span className="shrink-0">
                        {tx("Max")}{" "}{acc.capabilities.maxDurationSec}s · {acc.capabilities.maxFileSizeMb}{tx("MB")}
                      </span>
                    </div>

                    {acc.lastError && (
                      <div className="text-[10px] font-mono-code text-rose-300 bg-rose-500/10 px-2.5 py-1.5 rounded-lg flex flex-wrap items-center justify-between gap-2">
                        <span className="min-w-0 flex-1 break-words">{acc.lastError}</span>
                        {!acc.bridgeProvider &&
                          acc.connectionMode === "oauth" &&
                          (acc.status === "revoked" || acc.status === "expired") && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleLaunchOAuthBrowser(acc.platform)}
                              className="studio-btn !py-0.5 !px-2 !text-[10px] font-sans shrink-0"
                              style={{ borderColor: "rgba(252,165,165,0.4)", color: "#fecaca" }}
                            >
                              <Link2 size={10} /> {tx("Re-autorizar")}
                            </button>
                          )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
