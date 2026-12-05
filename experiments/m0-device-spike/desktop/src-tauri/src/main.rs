#[cfg(all(target_os = "linux", debug_assertions))]
#[path = "renderer-probe.rs"]
mod renderer_probe;

#[cfg(all(target_os = "linux", debug_assertions))]
fn run_restart_probe<R: tauri::Runtime>(webview: &tauri::Webview<R>, phase: &'static str) {
    // phase is one of three fixed test cases; no arbitrary script or data crosses the boundary.
    let script = format!("({})('{phase}')", include_str!("restart-probe.js"));
    let window = webview.window();
    if let Err(error) = webview.eval_with_callback(script, move |result| {
        if result.trim() == "true" {
            println!("PHAIRCOM_M0_RESTART_PROBE_OK:{phase}");
        } else {
            eprintln!("Native restart probe assertion failed: {phase}");
        }
        if let Err(error) = window.close() {
            eprintln!("Could not close the native test window: {error}");
        }
    }) {
        eprintln!("Could not evaluate native restart probe: {error}");
    }
}

#[cfg(all(target_os = "macos", debug_assertions))]
fn run_restart_probe<R: tauri::Runtime>(webview: &tauri::Webview<R>, phase: &'static str) {
    use tauri::Manager;

    let script = format!("({})('{phase}')", include_str!("restart-probe.js"));
    let app = webview.app_handle().clone();
    let callback_app = app.clone();

    if let Err(error) = webview.eval_with_callback(script, move |result| {
        if result.trim() == "true" {
            println!("PHAIRCOM_M0_RESTART_PROBE_OK:{phase}");
            use std::io::Write;
            if let Err(error) = std::io::stdout().flush() {
                eprintln!("Could not flush native restart probe marker: {error}");
                callback_app.exit(1);
            } else {
                callback_app.exit(0);
            }
        } else {
            eprintln!("Native restart probe assertion failed: {phase}");
            callback_app.exit(1);
        }
    }) {
        eprintln!("Could not evaluate native restart probe: {error}");
        app.exit(1);
    }
}

fn main() {
    let builder = tauri::Builder::default();

    #[cfg(all(any(target_os = "linux", target_os = "macos", target_os = "windows"), debug_assertions))]
    let builder = {
        let start_probe = std::env::var_os("PHAIRCOM_M0_START_PROBE").is_some();
        #[cfg(any(target_os = "linux", target_os = "macos"))]
        let restart_phase = match std::env::var("PHAIRCOM_M0_RESTART_PROBE").as_deref() {
            Ok("write") => Some("write"),
            Ok("read") => Some("read"),
            Ok("fresh") => Some("fresh"),
            _ => None,
        };
        #[cfg(target_os = "macos")]
        let restart_phase = restart_phase.filter(|_| {
            matches!(std::env::var("GITHUB_ACTIONS").as_deref(), Ok("true"))
                && matches!(std::env::var("RUNNER_ENVIRONMENT").as_deref(), Ok("github-hosted"))
        });
        #[cfg(not(any(target_os = "linux", target_os = "macos")))]
        let restart_phase: Option<&str> = None;

        #[cfg(target_os = "linux")]
        let renderer_probe = start_probe
            && restart_phase.is_none()
            && matches!(std::env::var("PHAIRCOM_M0_RENDERER_PROBE").as_deref(), Ok("1"))
            && matches!(std::env::var("GITHUB_ACTIONS").as_deref(), Ok("true"))
            && matches!(std::env::var("RUNNER_ENVIRONMENT").as_deref(), Ok("github-hosted"));
        if start_probe || restart_phase.is_some() {
            builder.on_page_load(move |webview, payload| {
                let url = payload.url();
                #[cfg(target_os = "windows")]
                let embedded_origin = url.scheme() == "http" && url.host_str() == Some("tauri.localhost");
                #[cfg(not(target_os = "windows"))]
                let embedded_origin = url.scheme() == "tauri" && url.host_str() == Some("localhost");

                if matches!(payload.event(), tauri::webview::PageLoadEvent::Finished)
                    && embedded_origin
                    && url.port().is_none()
                    && url.query().is_none()
                    && matches!(url.path(), "" | "/" | "/index.html")
                {
                    if start_probe {
                        println!("PHAIRCOM_M0_EMBEDDED_PAGE_FINISHED");
                    }
                    #[cfg(target_os = "linux")]
                    if renderer_probe {
                        renderer_probe::arm(webview);
                    }
                    #[cfg(any(target_os = "linux", target_os = "macos"))]
                    if let Some(phase) = restart_phase {
                        run_restart_probe(webview, phase);
                    }
                    #[cfg(not(any(target_os = "linux", target_os = "macos")))]
                    let _ = webview;
                }
            })
        } else {
            builder
        }
    };

    builder
        .run(tauri::generate_context!())
        .expect("PhairCom desktop test application could not start");
}
