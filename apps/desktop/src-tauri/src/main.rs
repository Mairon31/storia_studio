#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    #[cfg(target_os = "linux")]
    {
        // Mitigate WebKitGTK DMA-BUF / EGL blank-screen and Wayland GPU crashes on Linux
        // before GTK/WebKit initializes or spawns background threads.
        if std::env::var_os("WEBKIT_DISABLE_DMABUF_RENDERER").is_none()
            && std::env::var("STORIA_KEEP_DMABUF").ok().as_deref() != Some("1")
        {
            std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
        }
    }

    storia_studio_desktop_lib::run();
}
