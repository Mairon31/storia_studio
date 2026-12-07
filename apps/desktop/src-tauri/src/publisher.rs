use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use tauri::{AppHandle, Url};

/// Supported social publishing platforms matching `@storia/schema` 1:1.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SocialPlatform {
    YoutubeShorts,
    Tiktok,
    InstagramReels,
    FacebookReels,
    XVideo,
    LinkedinVideo,
    PinterestVideo,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PublisherDesktopInfo {
    pub publisher_db_path: String,
    pub vault_key_exists: bool,
    pub oauth_browser_ready: bool,
    pub supported_platforms: Vec<SocialPlatform>,
}

/// Official HTTPS OAuth 2.0 authorization hosts allowed for desktop system-browser launch.
const ALLOWED_OAUTH_HOSTS: &[&str] = &[
    "accounts.google.com",
    "www.tiktok.com",
    "www.facebook.com",
    "twitter.com",
    "x.com",
    "www.linkedin.com",
    "www.pinterest.com",
];

/// Validates that an OAuth authorization URL uses strictly HTTPS and points to an official
/// supported social platform host before opening it in the OS browser.
pub fn validate_oauth_authorize_url(raw_url: &str) -> Result<Url, String> {
    let trimmed = raw_url.trim();
    let parsed = Url::parse(trimmed).map_err(|e| format!("Invalid OAuth URL: {}", e))?;
    if parsed.scheme() != "https" {
        return Err("OAuth authorization URL must use https://".to_string());
    }
    let host = parsed
        .host_str()
        .map(|h| h.to_ascii_lowercase())
        .ok_or_else(|| "OAuth URL missing host".to_string())?;
    if !ALLOWED_OAUTH_HOSTS.contains(&host.as_str()) {
        return Err(format!("Untrusted OAuth host '{}'", host));
    }
    Ok(parsed)
}

pub fn resolve_vault_key_path() -> Option<PathBuf> {
    if let Ok(override_path) = std::env::var("STORIA_VAULT_KEY_PATH") {
        let trimmed = override_path.trim();
        if !trimmed.is_empty() {
            return Some(PathBuf::from(trimmed));
        }
    }
    dirs::home_dir().map(|home| home.join(".storia-studio").join(".vault.key"))
}

pub fn update_tray_publish_tooltip(app: &AppHandle, active_jobs: u32, failed_jobs: u32) {
    let tooltip = if failed_jobs > 0 {
        format!(
            "Storia Studio · {} active · {} failed publish job(s)",
            active_jobs, failed_jobs
        )
    } else if active_jobs > 0 {
        format!("Storia Studio · Publishing ({} active job(s))", active_jobs)
    } else {
        "Storia Studio".to_string()
    };

    if let Some(tray) = app.tray_by_id("main-tray") {
        let _ = tray.set_tooltip(Some(tooltip));
    }
}

pub fn all_supported_platforms() -> Vec<SocialPlatform> {
    vec![
        SocialPlatform::YoutubeShorts,
        SocialPlatform::Tiktok,
        SocialPlatform::InstagramReels,
        SocialPlatform::FacebookReels,
        SocialPlatform::XVideo,
        SocialPlatform::LinkedinVideo,
        SocialPlatform::PinterestVideo,
    ]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn oauth_url_allowlist_accepts_official_platforms_and_blocks_untrusted_hosts() {
        for ok in [
            "https://accounts.google.com/o/oauth2/v2/auth?client_id=abc",
            "https://www.tiktok.com/v2/auth/authorize/?client_key=abc",
            "https://www.facebook.com/v21.0/dialog/oauth?client_id=abc",
            "https://twitter.com/i/oauth2/authorize?client_id=abc",
            "https://www.linkedin.com/oauth/v2/authorization?client_id=abc",
            "https://www.pinterest.com/oauth/?client_id=abc",
        ] {
            assert!(validate_oauth_authorize_url(ok).is_ok(), "should allow {}", ok);
        }

        for bad in [
            "http://accounts.google.com/o/oauth2/v2/auth",
            "https://evil.example.com/oauth",
            "javascript:alert(1)",
            "file:///C:/Windows/System32/cmd.exe",
        ] {
            assert!(validate_oauth_authorize_url(bad).is_err(), "should reject {}", bad);
        }
    }
}
