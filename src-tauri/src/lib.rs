// Awai Shell host v1 for Kensaku: open a sibling Awai app, read how this app
// was opened. Nothing else: no network, filesystem, installer or shell command.
#[cfg(target_os = "android")]
struct AwaiShell(tauri::plugin::PluginHandle<tauri::DynRuntime>);

const SIBLINGS: [&str; 6] = ["renrakusaki", "hozon", "otegami", "memo", "kensaku", "burauza"];

fn valid_target(t: &serde_json::Value) -> bool {
    let app = t.get("app").and_then(|v| v.as_str()).unwrap_or("");
    let ty = t.get("objectType").and_then(|v| v.as_str()).unwrap_or("");
    let key_ok = match t.get("primaryKey") {
        None | Some(serde_json::Value::Null) => true,
        Some(v) => v.as_str().map_or(false, |k| !k.is_empty() && k.len() <= 128 && k.chars().all(|c| c.is_ascii_alphanumeric() || "_.:-".contains(c))),
    };
    let text_ok = match t.get("text") {
        None | Some(serde_json::Value::Null) => true,
        Some(v) => v.as_str().map_or(false, |s| s.len() <= 2048 && !s.chars().any(|c| c.is_control())),
    };
    SIBLINGS.contains(&app) && app != "kensaku"
        && !ty.is_empty() && ty.len() <= 64 && ty.chars().next().map_or(false, |c| c.is_ascii_uppercase()) && ty.chars().all(|c| c.is_ascii_alphanumeric())
        && key_ok && text_ok
}

#[tauri::command]
fn awai_host_info() -> serde_json::Value {
    serde_json::json!({"schema": "awai.shell.host.v1", "app": "network.awai.kensaku", "openApp": cfg!(target_os = "android")})
}

#[tauri::command]
async fn awai_open_app(_app: tauri::AppHandle, target: serde_json::Value) -> Result<(), String> {
    if !valid_target(&target) { return Err("invalid-target".into()); }
    #[cfg(target_os = "android")]
    {
        use tauri::Manager;
        let _: serde_json::Value = _app.state::<AwaiShell>().0.run_mobile_plugin_async("openApp", target).await
            .map_err(|e| if e.to_string().contains("app-not-installed") { "app-not-installed".to_string() } else { "open-app-failed".to_string() })?;
        return Ok(());
    }
    #[cfg(not(target_os = "android"))]
    Err("unsupported-operation".into())
}

#[tauri::command]
async fn awai_launch_target(_app: tauri::AppHandle) -> Result<Option<serde_json::Value>, String> {
    #[cfg(target_os = "android")]
    {
        use tauri::Manager;
        let r: serde_json::Value = _app.state::<AwaiShell>().0.run_mobile_plugin_async("launchTarget", serde_json::json!({})).await
            .map_err(|_| "launch-target-failed")?;
        return Ok(r.get("target").filter(|v| !v.is_null()).cloned());
    }
    #[cfg(not(target_os = "android"))]
    Ok(None)
}

fn journal_dir(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    use tauri::Manager;
    Ok(app.path().app_data_dir().map_err(|_| "journal-io-failed")?.join("journal"))
}

#[tauri::command]
async fn awai_journal_read(app: tauri::AppHandle) -> Result<Option<String>, String> {
    awai_journal::read(&journal_dir(&app)?)
}

/// Returns only after the journal is on disk (AWAI-4391).
#[tauri::command]
async fn awai_journal_write(app: tauri::AppHandle, journal: String) -> Result<(), String> {
    awai_journal::write(&journal_dir(&app)?, &journal)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .runtime(tauri_runtime_wry::Wry::default())
        .plugin(tauri::plugin::Builder::<tauri::DynRuntime, ()>::new("awai-shell").setup(|_app, _api| {
            #[cfg(target_os = "android")]
            {
                use tauri::Manager;
                let handle = _api.register_android_plugin("network.awai.shell", "AwaiShellPlugin")?;
                _app.manage(AwaiShell(handle));
            }
            Ok(())
        }).build())
        .invoke_handler(tauri::generate_handler![awai_host_info, awai_open_app, awai_launch_target, awai_journal_read, awai_journal_write])
        .run(tauri::generate_context!())
        .expect("Kensaku initialization failed");
}

#[cfg(test)]
mod tests {
    use super::valid_target;
    use serde_json::json;
    #[test]
    fn accepts_only_allow_listed_targets() {
        assert!(valid_target(&json!({"app": "hozon", "objectType": "File", "primaryKey": "file-1"})));
        assert!(!valid_target(&json!({"app": "kensaku", "objectType": "File"})));
        assert!(!valid_target(&json!({"app": "evil", "objectType": "File"})));
        assert!(!valid_target(&json!({"app": "hozon", "objectType": "file"})));
        assert!(!valid_target(&json!({"app": "hozon", "objectType": "File", "primaryKey": "../x"})));
        assert!(!valid_target(&json!({"app": "hozon", "objectType": "File", "text": "a\nb"})));
    }
}
