pub mod i18n;
pub mod publisher;
pub mod runtime;

use i18n::{strings, Locale};
use runtime::{
    clear_active_runtime_override, current_platform_label, desktop_bootstrap_config_path,
    launch_verified_update_installer, local_server_url, normalize_host_path, open_in_system,
    prepare_verified_update_installer, probe_ffmpeg, probe_node, read_bind_config,
    read_close_to_tray, read_preferred_language, resolve_available_bind, resolve_storia_paths,
    write_close_to_tray, write_preferred_language, BootSnapshot, ServerSupervisor, ToolProbe,
    DEFAULT_PORT, LOOPBACK_ADDR,
};
use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{mpsc, Arc, Mutex};
use std::thread;
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, RunEvent, State, Url, WindowEvent, Wry};
use tauri_plugin_dialog::DialogExt;

struct TrayItems {
    open: MenuItem<Wry>,
    open_projects_view: MenuItem<Wry>,
    open_browser: MenuItem<Wry>,
    projects: MenuItem<Wry>,
    background: MenuItem<Wry>,
    restart: MenuItem<Wry>,
    quit: MenuItem<Wry>,
}

struct DesktopAppState {
    supervisor: Arc<ServerSupervisor>,
    snapshot: Arc<Mutex<BootSnapshot>>,
    resource_dir: Option<PathBuf>,
    app_data_dir: Option<PathBuf>,
    locale: Arc<Mutex<Locale>>,
    close_to_tray: Arc<AtomicBool>,
    explicit_exit: Arc<AtomicBool>,
    boot_generation: Arc<AtomicU64>,
    tray_items: Mutex<Option<TrayItems>>,
}

fn resolve_initial_locale() -> Locale {
    let boot_path = desktop_bootstrap_config_path();
    if let Some(saved) = read_preferred_language(&boot_path) {
        if let Some(loc) = Locale::from_code(&saved) {
            return loc;
        }
    }
    Locale::detect_system()
}

fn empty_probe() -> ToolProbe {
    ToolProbe {
        found: false,
        path: None,
        version: None,
    }
}

fn initial_snapshot(locale: Locale) -> BootSnapshot {
    let s = strings(locale);
    BootSnapshot {
        phase: "starting".to_string(),
        message: s.boot_starting.to_string(),
        ready: false,
        error: None,
        server_url: local_server_url(DEFAULT_PORT),
        port: DEFAULT_PORT,
        host: LOOPBACK_ADDR.to_string(),
        data_dir: String::new(),
        projects_dir: String::new(),
        runtime_root: String::new(),
        node: empty_probe(),
        ffmpeg: empty_probe(),
        logs: Vec::new(),
        platform: current_platform_label(),
        language: locale.as_str().to_string(),
    }
}

fn update_snapshot(
    snap: &Arc<Mutex<BootSnapshot>>,
    supervisor: &ServerSupervisor,
    f: impl FnOnce(&mut BootSnapshot),
) {
    if let Ok(mut guard) = snap.lock() {
        f(&mut guard);
        guard.logs = supervisor.recent_logs();
    }
}

fn spawn_boot_sequence(
    app: AppHandle,
    supervisor: Arc<ServerSupervisor>,
    snapshot: Arc<Mutex<BootSnapshot>>,
    locale_state: Arc<Mutex<Locale>>,
    boot_generation: Arc<AtomicU64>,
    resource_dir: Option<PathBuf>,
    app_data_dir: Option<PathBuf>,
    force_restart: bool,
) {
    let my_gen = boot_generation.fetch_add(1, Ordering::SeqCst) + 1;
    thread::spawn(move || {
        let is_current = || boot_generation.load(Ordering::SeqCst) == my_gen;
        let locale = locale_state
            .lock()
            .map(|g| *g)
            .unwrap_or_else(|_| resolve_initial_locale());
        let tr = strings(locale);

        if force_restart {
            supervisor.stop();
            thread::sleep(Duration::from_millis(180));
        }
        if !is_current() {
            return;
        }

        update_snapshot(&snapshot, &supervisor, |s| {
            s.phase = "probing".to_string();
            s.ready = false;
            s.error = None;
            s.language = locale.as_str().to_string();
            s.message = tr.boot_probing.to_string();
        });

        let mut paths = match resolve_storia_paths(resource_dir.as_deref(), app_data_dir.as_deref()) {
            Ok(p) => p,
            Err(err) => {
                if is_current() {
                    update_snapshot(&snapshot, &supervisor, |s| {
                        s.phase = "error".to_string();
                        s.message = tr.boot_package_not_found.to_string();
                        s.error = Some(err);
                    });
                }
                return;
            }
        };

        let preferred_bind = read_bind_config(&paths.models_dir, None);
        let (bind, occupied_port) = resolve_available_bind(preferred_bind);
        if let Some(prev_port) = occupied_port {
            supervisor.push_log(format!(
                "[launcher] Puerto {} ocupado por otro proceso; cambiando automáticamente al puerto {}",
                prev_port, bind.port
            ));
        }
        let server_url = local_server_url(bind.port);
        let mut node = probe_node(&paths.runtime_root);
        let ffmpeg = probe_ffmpeg(&paths.runtime_root, Some(&paths.models_dir));

        if !is_current() {
            return;
        }

        update_snapshot(&snapshot, &supervisor, |s| {
            s.runtime_root = paths.runtime_root.to_string_lossy().to_string();
            s.data_dir = paths.data_dir.to_string_lossy().to_string();
            s.projects_dir = paths.projects_dir.to_string_lossy().to_string();
            s.port = bind.port;
            s.host = bind.host.clone();
            s.server_url = server_url.clone();
            s.node = node.clone();
            s.ffmpeg = ffmpeg.clone();
        });

        let Some(mut node_bin) = node.path.clone() else {
            update_snapshot(&snapshot, &supervisor, |s| {
                s.phase = "error".to_string();
                s.message = tr.boot_node_missing.to_string();
                s.error = Some(tr.boot_node_hint.to_string());
            });
            return;
        };

        update_snapshot(&snapshot, &supervisor, |s| {
            s.phase = "launching".to_string();
            s.message = format!("{} {}…", tr.boot_launching_prefix, bind.port);
        });

        let try_start_and_wait = |p: &runtime::StoriaPaths, nb: &str| -> Result<(), (bool, String)> {
            if let Err(err) = supervisor.start(p, &bind, nb, true) {
                return Err((true, err));
            }
            if let Err(err) = supervisor.wait_until_healthy(bind.port, Duration::from_secs(25)) {
                supervisor.stop();
                return Err((false, err));
            }
            Ok(())
        };

        if let Err((is_start_err, err)) = try_start_and_wait(&paths, &node_bin) {
            if !is_current() {
                return;
            }
            // If an in-app runtime update failed to start or pass healthcheck, roll back once to the bundled runtime.
            if paths.using_override_runtime {
                supervisor.push_log(format!(
                    "[launcher] Runtime actualizado falló al arrancar ({}). Revirtiendo automáticamente al runtime incluido…",
                    err
                ));
                let _ = clear_active_runtime_override(&paths.bootstrap_config_path);
                let bundled = paths.bundled_runtime_root.clone();
                paths.runtime_root = bundled.clone();
                paths.server_entry = bundled.join("apps").join("server").join("dist").join("index.js");
                paths.studio_dist = bundled.join("apps").join("studio").join("dist");
                paths.using_override_runtime = false;
                node = probe_node(&paths.runtime_root);
                if let Some(bundled_node) = node.path.clone() {
                    node_bin = bundled_node;
                }
                update_snapshot(&snapshot, &supervisor, |s| {
                    s.runtime_root = paths.runtime_root.to_string_lossy().to_string();
                    s.node = node.clone();
                    s.message = format!("{} {}…", tr.boot_launching_prefix, bind.port);
                });
                if let Err((rb_is_start, rb_err)) = try_start_and_wait(&paths, &node_bin) {
                    if is_current() {
                        update_snapshot(&snapshot, &supervisor, |s| {
                            s.phase = "error".to_string();
                            s.message = if rb_is_start {
                                tr.boot_start_error.to_string()
                            } else {
                                tr.boot_timeout_error.to_string()
                            };
                            s.error = Some(rb_err);
                        });
                    }
                    return;
                }
            } else {
                update_snapshot(&snapshot, &supervisor, |s| {
                    s.phase = "error".to_string();
                    s.message = if is_start_err {
                        tr.boot_start_error.to_string()
                    } else {
                        tr.boot_timeout_error.to_string()
                    };
                    s.error = Some(err);
                });
                return;
            }
        }

        if !is_current() {
            return;
        }

        update_snapshot(&snapshot, &supervisor, |s| {
            s.phase = "ready".to_string();
            s.ready = true;
            s.error = None;
            s.message = format!("{} {}", tr.boot_connected_prefix, server_url);
        });

        if let Some(window) = app.get_webview_window("main") {
            let nav_url = if force_restart {
                let ts = SystemTime::now()
                    .duration_since(UNIX_EPOCH)
                    .map(|d| d.as_millis())
                    .unwrap_or(0);
                format!("{}/?restarted={}", server_url, ts)
            } else {
                server_url.clone()
            };
            if let Ok(target) = Url::parse(&nav_url) {
                let _ = window.navigate(target);
            }
        }
    });
}

#[tauri::command]
fn get_boot_state(state: State<'_, DesktopAppState>) -> BootSnapshot {
    let locale = state.locale.lock().map(|g| *g).unwrap_or(Locale::En);
    let mut snap = state
        .snapshot
        .lock()
        .map(|g| g.clone())
        .unwrap_or_else(|_| initial_snapshot(locale));
    snap.language = locale.as_str().to_string();
    snap.logs = state.supervisor.recent_logs();
    snap
}

#[tauri::command]
fn set_desktop_language(
    state: State<'_, DesktopAppState>,
    language: String,
) -> Result<String, String> {
    let next_locale = Locale::from_code(&language).unwrap_or(Locale::En);
    if let Ok(mut guard) = state.locale.lock() {
        *guard = next_locale;
    }
    if let Ok(mut snap) = state.snapshot.lock() {
        snap.language = next_locale.as_str().to_string();
    }
    let tr = strings(next_locale);
    let bg_enabled = state.close_to_tray.load(Ordering::Relaxed);
    if let Ok(guard) = state.tray_items.lock() {
        if let Some(items) = guard.as_ref() {
            let _ = items.open.set_text(tr.tray_open);
            let _ = items.open_projects_view.set_text(tr.tray_open_projects_view);
            let _ = items.open_browser.set_text(tr.tray_open_browser);
            let _ = items.projects.set_text(tr.tray_projects);
            let _ = items.background.set_text(if bg_enabled {
                tr.tray_background_on
            } else {
                tr.tray_background_off
            });
            let _ = items.restart.set_text(tr.tray_restart);
            let _ = items.quit.set_text(tr.tray_quit);
        }
    }
    let boot_path = desktop_bootstrap_config_path();
    let _ = write_preferred_language(&boot_path, next_locale.as_str());
    Ok(next_locale.as_str().to_string())
}

#[tauri::command]
fn get_close_to_tray(state: State<'_, DesktopAppState>) -> bool {
    state.close_to_tray.load(Ordering::SeqCst)
}

#[tauri::command]
fn set_close_to_tray(
    app: AppHandle,
    state: State<'_, DesktopAppState>,
    enabled: bool,
) -> Result<bool, String> {
    let boot_path = desktop_bootstrap_config_path();
    write_close_to_tray(&boot_path, enabled)?;
    state.close_to_tray.store(enabled, Ordering::SeqCst);
    let locale = state.locale.lock().map(|g| *g).unwrap_or(Locale::En);
    let tr = strings(locale);
    if let Ok(guard) = state.tray_items.lock() {
        if let Some(items) = guard.as_ref() {
            let _ = items.background.set_text(if enabled {
                tr.tray_background_on
            } else {
                tr.tray_background_off
            });
        }
    }
    let _ = app.emit("storia-close-to-tray-changed", enabled);
    Ok(enabled)
}

#[tauri::command]
fn retry_boot(app: AppHandle, state: State<'_, DesktopAppState>) {
    spawn_boot_sequence(
        app,
        Arc::clone(&state.supervisor),
        Arc::clone(&state.snapshot),
        Arc::clone(&state.locale),
        Arc::clone(&state.boot_generation),
        state.resource_dir.clone(),
        state.app_data_dir.clone(),
        false,
    );
}

#[tauri::command]
fn restart_server(app: AppHandle, state: State<'_, DesktopAppState>) {
    spawn_boot_sequence(
        app,
        Arc::clone(&state.supervisor),
        Arc::clone(&state.snapshot),
        Arc::clone(&state.locale),
        Arc::clone(&state.boot_generation),
        state.resource_dir.clone(),
        state.app_data_dir.clone(),
        true,
    );
}

#[tauri::command]
fn open_data_dir(state: State<'_, DesktopAppState>) -> Result<(), String> {
    let locale = state.locale.lock().map(|g| *g).unwrap_or(Locale::En);
    let tr = strings(locale);
    let dir = state
        .snapshot
        .lock()
        .ok()
        .map(|s| s.projects_dir.clone())
        .filter(|s| !s.is_empty())
        .ok_or_else(|| tr.err_projects_not_ready.to_string())?;
    open_in_system(&dir)
}

#[tauri::command]
fn open_external_url(state: State<'_, DesktopAppState>, url: String) -> Result<(), String> {
    let locale = state.locale.lock().map(|g| *g).unwrap_or(Locale::En);
    let tr = strings(locale);
    if !url.starts_with("https://") && !url.starts_with("http://") {
        return Err(tr.err_url_scheme.to_string());
    }
    open_in_system(&url)
}

#[tauri::command]
async fn pick_folder(
    app: AppHandle,
    state: State<'_, DesktopAppState>,
    title: Option<String>,
) -> Result<Option<String>, String> {
    let locale = state.locale.lock().map(|g| *g).unwrap_or(Locale::En);
    let tr = strings(locale);
    let (tx, rx) = mpsc::channel();
    let mut builder = app.dialog().file();
    if let Some(t) = title.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        builder = builder.set_title(t);
    }
    builder.pick_folder(move |folder_path| {
        let resolved = folder_path.and_then(|fp| {
            fp.into_path()
                .ok()
                .map(|p| normalize_host_path(p).to_string_lossy().to_string())
        });
        let _ = tx.send(resolved);
    });
    tauri::async_runtime::spawn_blocking(move || rx.recv().ok().flatten())
        .await
        .map_err(|e| format!("{}: {}", tr.err_pick_folder, e))
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct PickedMediaFile {
    filename: String,
    base64: String,
    size_bytes: usize,
}

fn encode_base64(bytes: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(bytes.len().div_ceil(3) * 4);
    for chunk in bytes.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let triple = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((triple >> 18) & 0x3f) as usize] as char);
        out.push(TABLE[((triple >> 12) & 0x3f) as usize] as char);
        if chunk.len() > 1 {
            out.push(TABLE[((triple >> 6) & 0x3f) as usize] as char);
        } else {
            out.push('=');
        }
        if chunk.len() > 2 {
            out.push(TABLE[(triple & 0x3f) as usize] as char);
        } else {
            out.push('=');
        }
    }
    out
}

/// Native OS file picker (NSOpenPanel on macOS, Win32 IFileOpenDialog on Windows, GTK/Portal on Linux).
#[tauri::command]
async fn pick_media_files(
    app: AppHandle,
    state: State<'_, DesktopAppState>,
    title: Option<String>,
    filter_name: Option<String>,
    extensions: Option<Vec<String>>,
    multiple: Option<bool>,
) -> Result<Vec<PickedMediaFile>, String> {
    const MAX_FILE_BYTES: u64 = 64 * 1024 * 1024;
    let locale = state.locale.lock().map(|g| *g).unwrap_or(Locale::En);
    let tr = strings(locale);
    let (tx, rx) = mpsc::channel::<Vec<PathBuf>>();

    let mut builder = app.dialog().file();
    if let Some(t) = title.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        builder = builder.set_title(t);
    }
    if let Some(ref exts) = extensions {
        let cleaned: Vec<String> = exts
            .iter()
            .map(|e| e.trim().trim_start_matches('.').to_lowercase())
            .filter(|e| !e.is_empty())
            .collect();
        if !cleaned.is_empty() {
            let ext_refs: Vec<&str> = cleaned.iter().map(String::as_str).collect();
            let label = filter_name
                .as_deref()
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .unwrap_or(tr.filter_media_default);
            builder = builder.add_filter(label, &ext_refs);
        }
    }

    if multiple.unwrap_or(false) {
        builder.pick_files(move |paths| {
            let resolved: Vec<PathBuf> = paths
                .unwrap_or_default()
                .into_iter()
                .filter_map(|fp| fp.into_path().ok().map(normalize_host_path))
                .collect();
            let _ = tx.send(resolved);
        });
    } else {
        builder.pick_file(move |path| {
            let resolved: Vec<PathBuf> = path
                .and_then(|fp| fp.into_path().ok().map(normalize_host_path))
                .into_iter()
                .collect();
            let _ = tx.send(resolved);
        });
    }

    let picked_paths = tauri::async_runtime::spawn_blocking(move || rx.recv().unwrap_or_default())
        .await
        .map_err(|e| format!("{}: {}", tr.err_pick_files, e))?;

    let mut results = Vec::with_capacity(picked_paths.len());
    for path in picked_paths {
        let meta = fs::metadata(&path)
            .map_err(|e| format!("Failed to read '{}': {}", path.display(), e))?;
        if meta.len() > MAX_FILE_BYTES {
            return Err(format!(
                "File '{}' exceeds the 64 MB limit.",
                path.file_name().and_then(|n| n.to_str()).unwrap_or("file")
            ));
        }
        let bytes = fs::read(&path)
            .map_err(|e| format!("Failed to read '{}': {}", path.display(), e))?;
        let filename = path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("media.bin")
            .to_string();
        results.push(PickedMediaFile {
            filename,
            size_bytes: bytes.len(),
            base64: encode_base64(&bytes),
        });
    }
    Ok(results)
}

#[tauri::command]
fn install_update_and_restart(
    app: AppHandle,
    state: State<'_, DesktopAppState>,
    installer_path: String,
) -> Result<bool, String> {
    let paths = resolve_storia_paths(state.resource_dir.as_deref(), state.app_data_dir.as_deref())?;
    let updates_dir = paths.models_dir.join("updates");
    let installer = PathBuf::from(installer_path.trim());

    // Validate path & check whether the installer requires exiting BEFORE stopping the running server.
    let (_canonical, will_exit) = prepare_verified_update_installer(&installer, &updates_dir)?;
    if will_exit {
        state.supervisor.stop();
    }

    let should_exit = launch_verified_update_installer(&installer, &updates_dir)?;
    if should_exit {
        state.explicit_exit.store(true, Ordering::SeqCst);
        if !will_exit {
            state.supervisor.stop();
        }
        let app_clone = app.clone();
        thread::spawn(move || {
            thread::sleep(Duration::from_millis(250));
            app_clone.exit(0);
        });
    }
    Ok(should_exit)
}

#[tauri::command]
fn get_desktop_build_info(state: State<'_, DesktopAppState>) -> serde_json::Value {
    let locale = state.locale.lock().map(|g| *g).unwrap_or(Locale::En);
    serde_json::json!({
        "version": env!("CARGO_PKG_VERSION"),
        "channel": env!("STORIA_BUILD_CHANNEL"),
        "commitSha": env!("STORIA_BUILD_COMMIT"),
        "commitShort": env!("STORIA_BUILD_SHORT"),
        "repo": env!("STORIA_UPDATE_REPO"),
        "platform": current_platform_label(),
        "language": locale.as_str(),
    })
}

#[tauri::command]
fn publisher_open_oauth_browser(auth_url: String) -> Result<(), String> {
    let validated = publisher::validate_oauth_authorize_url(&auth_url)?;
    open::that_detached(validated.as_str())
        .map_err(|e| format!("Could not open system browser: {}", e))
}

#[tauri::command]
fn publisher_set_tray_badge(app: AppHandle, active_jobs: u32, failed_jobs: u32) {
    publisher::update_tray_publish_tooltip(&app, active_jobs, failed_jobs);
}

#[tauri::command]
fn publisher_get_desktop_info(
    state: State<'_, DesktopAppState>,
) -> Result<publisher::PublisherDesktopInfo, String> {
    let paths = resolve_storia_paths(state.resource_dir.as_deref(), state.app_data_dir.as_deref())?;
    let db_path = paths.models_dir.join("config").join("publisher.db");
    let vault_exists = publisher::resolve_vault_key_path()
        .map(|p| p.exists())
        .unwrap_or(false);
    Ok(publisher::PublisherDesktopInfo {
        publisher_db_path: db_path.to_string_lossy().to_string(),
        vault_key_exists: vault_exists,
        oauth_browser_ready: true,
        supported_platforms: publisher::all_supported_platforms(),
    })
}

fn focus_main_window(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.unminimize();
        let _ = win.show();
        let _ = win.set_focus();
    }
}

pub fn run() {
    #[cfg(target_os = "linux")]
    {
        if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none()
            && std::env::var("STORIA_KEEP_DMABUF").ok().as_deref() != Some("1")
        {
            std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
        }
    }

    let initial_locale = resolve_initial_locale();
    let initial_close_to_tray = read_close_to_tray(&desktop_bootstrap_config_path());
    let supervisor = Arc::new(ServerSupervisor::new());
    let snapshot = Arc::new(Mutex::new(initial_snapshot(initial_locale)));
    let locale_state = Arc::new(Mutex::new(initial_locale));
    let close_to_tray_state = Arc::new(AtomicBool::new(initial_close_to_tray));
    let explicit_exit_state = Arc::new(AtomicBool::new(false));
    let boot_generation_state = Arc::new(AtomicU64::new(0));
    let supervisor_for_exit = Arc::clone(&supervisor);
    let supervisor_for_window = Arc::clone(&supervisor);
    let close_to_tray_for_window = Arc::clone(&close_to_tray_state);
    let explicit_exit_for_window = Arc::clone(&explicit_exit_state);
    let close_to_tray_for_run = Arc::clone(&close_to_tray_state);
    let explicit_exit_for_run = Arc::clone(&explicit_exit_state);

    let app = tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .on_window_event(move |window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" {
                    if close_to_tray_for_window.load(Ordering::SeqCst) {
                        // Default behavior: hide the main window to the system tray so the local server,
                        // scheduled Auto Publisher queue, OAuth token refresh loop, and tunnels stay alive.
                        api.prevent_close();
                        let _ = window.hide();
                    } else {
                        explicit_exit_for_window.store(true, Ordering::SeqCst);
                        supervisor_for_window.stop();
                        window.app_handle().exit(0);
                    }
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            get_boot_state,
            retry_boot,
            restart_server,
            open_data_dir,
            open_external_url,
            pick_folder,
            pick_media_files,
            install_update_and_restart,
            get_desktop_build_info,
            set_desktop_language,
            get_close_to_tray,
            set_close_to_tray,
            publisher_open_oauth_browser,
            publisher_set_tray_badge,
            publisher_get_desktop_info
        ])
        .setup(move |app| {
            let resource_dir = app.path().resource_dir().ok();
            let app_data_dir = app.path().app_data_dir().ok();
            let tr = strings(initial_locale);

            let open_item = MenuItem::with_id(app, "open", tr.tray_open, true, None::<&str>)?;
            let open_projects_view_item = MenuItem::with_id(
                app,
                "open_projects_view",
                tr.tray_open_projects_view,
                true,
                None::<&str>,
            )?;
            let open_browser_item = MenuItem::with_id(
                app,
                "open_browser",
                tr.tray_open_browser,
                true,
                None::<&str>,
            )?;
            let projects_item =
                MenuItem::with_id(app, "projects", tr.tray_projects, true, None::<&str>)?;
            let sep_main = PredefinedMenuItem::separator(app)?;
            let background_label = if initial_close_to_tray {
                tr.tray_background_on
            } else {
                tr.tray_background_off
            };
            let background_item =
                MenuItem::with_id(app, "toggle_background", background_label, true, None::<&str>)?;
            let restart_item =
                MenuItem::with_id(app, "restart", tr.tray_restart, true, None::<&str>)?;
            let sep_quit = PredefinedMenuItem::separator(app)?;
            let quit_item = MenuItem::with_id(app, "quit", tr.tray_quit, true, None::<&str>)?;
            let menu = Menu::with_items(
                app,
                &[
                    &open_item,
                    &open_projects_view_item,
                    &open_browser_item,
                    &projects_item,
                    &sep_main,
                    &background_item,
                    &restart_item,
                    &sep_quit,
                    &quit_item,
                ],
            )?;

            app.manage(DesktopAppState {
                supervisor: Arc::clone(&supervisor),
                snapshot: Arc::clone(&snapshot),
                resource_dir: resource_dir.clone(),
                app_data_dir: app_data_dir.clone(),
                locale: Arc::clone(&locale_state),
                close_to_tray: Arc::clone(&close_to_tray_state),
                explicit_exit: Arc::clone(&explicit_exit_state),
                boot_generation: Arc::clone(&boot_generation_state),
                tray_items: Mutex::new(Some(TrayItems {
                    open: open_item,
                    open_projects_view: open_projects_view_item,
                    open_browser: open_browser_item,
                    projects: projects_item,
                    background: background_item,
                    restart: restart_item,
                    quit: quit_item,
                })),
            });

            let mut tray_builder = TrayIconBuilder::with_id("main-tray")
                .menu(&menu)
                .tooltip("Storia Studio")
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => focus_main_window(app),
                    "open_projects_view" => {
                        focus_main_window(app);
                        let server_url = {
                            let st = app.state::<DesktopAppState>();
                            st.snapshot
                                .lock()
                                .ok()
                                .map(|s| s.server_url.clone())
                                .unwrap_or_default()
                        };
                        if let Some(win) = app.get_webview_window("main") {
                            if let Ok(target) = Url::parse(&format!("{}/", server_url.trim_end_matches('/'))) {
                                let _ = win.navigate(target);
                            }
                        }
                    }
                    "open_browser" => {
                        let server_url = {
                            let st = app.state::<DesktopAppState>();
                            st.snapshot
                                .lock()
                                .ok()
                                .map(|s| s.server_url.clone())
                                .unwrap_or_default()
                        };
                        if !server_url.is_empty() {
                            let _ = open_in_system(&server_url);
                        }
                    }
                    "projects" => {
                        let projects_dir = {
                            let st = app.state::<DesktopAppState>();
                            st.snapshot
                                .lock()
                                .ok()
                                .map(|s| s.projects_dir.clone())
                                .unwrap_or_default()
                        };
                        if !projects_dir.is_empty() {
                            let _ = open_in_system(&projects_dir);
                        }
                    }
                    "toggle_background" => {
                        let st = app.state::<DesktopAppState>();
                        let next = !st.close_to_tray.load(Ordering::SeqCst);
                        if write_close_to_tray(&desktop_bootstrap_config_path(), next).is_ok() {
                            st.close_to_tray.store(next, Ordering::SeqCst);
                            let locale = st.locale.lock().map(|g| *g).unwrap_or(Locale::En);
                            let tr = strings(locale);
                            if let Ok(guard) = st.tray_items.lock() {
                                if let Some(items) = guard.as_ref() {
                                    let _ = items.background.set_text(if next {
                                        tr.tray_background_on
                                    } else {
                                        tr.tray_background_off
                                    });
                                }
                            }
                            let _ = app.emit("storia-close-to-tray-changed", next);
                        }
                    }
                    "restart" => {
                        let st = app.state::<DesktopAppState>();
                        spawn_boot_sequence(
                            app.clone(),
                            Arc::clone(&st.supervisor),
                            Arc::clone(&st.snapshot),
                            Arc::clone(&st.locale),
                            Arc::clone(&st.boot_generation),
                            st.resource_dir.clone(),
                            st.app_data_dir.clone(),
                            true,
                        );
                    }
                    "quit" => {
                        let st = app.state::<DesktopAppState>();
                        st.explicit_exit.store(true, Ordering::SeqCst);
                        st.supervisor.stop();
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| match event {
                    TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    }
                    | TrayIconEvent::DoubleClick {
                        button: MouseButton::Left,
                        ..
                    } => {
                        focus_main_window(tray.app_handle());
                    }
                    _ => {}
                });

            if let Some(icon) = app.default_window_icon().cloned() {
                tray_builder = tray_builder.icon(icon);
            }
            #[cfg(target_os = "macos")]
            {
                tray_builder = tray_builder.icon_as_template(false);
            }
            let _ = tray_builder.build(app);

            spawn_boot_sequence(
                app.handle().clone(),
                Arc::clone(&supervisor),
                Arc::clone(&snapshot),
                Arc::clone(&locale_state),
                Arc::clone(&boot_generation_state),
                resource_dir,
                app_data_dir,
                false,
            );

            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error building Storia Studio desktop app");

    app.run(move |app_handle, event| match event {
        #[cfg(target_os = "macos")]
        RunEvent::Reopen { .. } => {
            focus_main_window(app_handle);
        }
        RunEvent::ExitRequested { api, code, .. } => {
            if !explicit_exit_for_run.load(Ordering::SeqCst)
                && close_to_tray_for_run.load(Ordering::SeqCst)
                && code.is_none()
            {
                api.prevent_exit();
            }
        }
        RunEvent::Exit => {
            supervisor_for_exit.stop();
        }
        _ => {
            let _ = app_handle;
        }
    });
}

#[cfg(test)]
mod tests {
    use super::i18n::{strings, Locale};
    use tauri::utils::acl::RemoteUrlPattern;
    use tauri::Url;

    #[test]
    fn loopback_remote_url_patterns_match_studio_server_and_reject_external_hosts() {
        let ip_pat: RemoteUrlPattern = "http://127.0.0.1:*".parse().unwrap();
        let host_pat: RemoteUrlPattern = "http://localhost:*".parse().unwrap();

        for allowed in [
            "http://127.0.0.1:4310/",
            "http://127.0.0.1:4310/?restarted=12345",
            "http://127.0.0.1:4310/projects/demo",
            "http://127.0.0.1:5173/",
        ] {
            let u = Url::parse(allowed).unwrap();
            assert!(ip_pat.test(&u), "expected 127.0.0.1 pattern to match {}", allowed);
        }

        for allowed in [
            "http://localhost:4310/",
            "http://localhost:5173/projects/demo",
        ] {
            let u = Url::parse(allowed).unwrap();
            assert!(host_pat.test(&u), "expected localhost pattern to match {}", allowed);
        }

        for blocked in [
            "https://evil.example.com/",
            "https://127.0.0.1:4310/",
            "http://192.168.1.50:4310/",
        ] {
            let u = Url::parse(blocked).unwrap();
            assert!(!ip_pat.test(&u), "expected 127.0.0.1 pattern to reject {}", blocked);
            assert!(!host_pat.test(&u), "expected localhost pattern to reject {}", blocked);
        }
    }

    #[test]
    fn desktop_i18n_parses_all_supported_locales() {
        assert_eq!(Locale::from_code("en-US"), Some(Locale::En));
        assert_eq!(Locale::from_code("es_ES.UTF-8"), Some(Locale::Es));
        assert_eq!(Locale::from_code("pt-BR"), Some(Locale::Pt));
        assert_eq!(Locale::from_code("fr_FR"), Some(Locale::Fr));
        assert_eq!(Locale::from_code("xx"), None);

        for loc in [Locale::En, Locale::Es, Locale::Pt, Locale::Fr] {
            let tr = strings(loc);
            assert!(!tr.tray_open.is_empty());
            assert!(!tr.boot_starting.is_empty());
        }
    }

    #[test]
    fn close_to_tray_defaults_to_true_and_persists_user_override() {
        let tmp_dir = std::env::temp_dir().join(format!(
            "storia-tray-default-test-{}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&tmp_dir);
        std::fs::create_dir_all(&tmp_dir).unwrap();
        let boot_path = tmp_dir.join("desktop-bootstrap.json");

        // Missing file => enabled by default
        assert!(super::runtime::read_close_to_tray(&boot_path));

        // Existing file without closeToTray key => enabled by default
        super::runtime::write_preferred_language(&boot_path, "es").unwrap();
        assert!(super::runtime::read_close_to_tray(&boot_path));

        // Explicit opt-out => disabled, preserving sibling fields
        super::runtime::write_close_to_tray(&boot_path, false).unwrap();
        assert!(!super::runtime::read_close_to_tray(&boot_path));
        assert_eq!(
            super::runtime::read_preferred_language(&boot_path).as_deref(),
            Some("es")
        );

        // Explicit re-enable => enabled
        super::runtime::write_close_to_tray(&boot_path, true).unwrap();
        assert!(super::runtime::read_close_to_tray(&boot_path));

        let _ = std::fs::remove_dir_all(&tmp_dir);
    }
}
