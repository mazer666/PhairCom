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

fn main() {
    let builder = tauri::Builder::default();

    #[cfg(all(any(target_os = "linux", target_os = "macos", target_os = "windows"), debug_assertions))]
    let builder = {
        let start_probe = std::env::var_os("PHAIRCOM_M0_START_PROBE").is_some();
        #[cfg(target_os = "linux")]
        let restart_phase = match std::env::var("PHAIRCOM_M0_RESTART_PROBE").as_deref() {
            Ok("write") => Some("write"),
            Ok("read") => Some("read"),
            Ok("fresh") => Some("fresh"),
            _ => None,
        };
        #[cfg(not(target_os = "linux"))]
        let restart_phase: Option<&str> = None;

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
                    if let Some(phase) = restart_phase {
                        run_restart_probe(webview, phase);
                    }
                    #[cfg(not(target_os = "linux"))]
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
