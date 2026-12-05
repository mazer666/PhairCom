use std::sync::mpsc::sync_channel;
use std::time::Duration;

pub fn arm<R: tauri::Runtime>(webview: &tauri::Webview<R>) {
    let (installed_tx, installed_rx) = sync_channel(1);
    let installer = include_str!("arm-renderer-probe.js");
    if webview.eval_with_callback(installer, move |result| {
        let _ = installed_tx.try_send(result.trim() == "true");
    }).is_err() {
        println!("PHAIRCOM_M0_RENDERER_PROBE_INSTALL_ERROR");
        return;
    }

    let view = webview.clone();
    std::thread::spawn(move || {
        if installed_rx.recv_timeout(Duration::from_secs(3)) != Ok(true) {
            println!("PHAIRCOM_M0_RENDERER_PROBE_INSTALL_ERROR");
            return;
        }
        println!("PHAIRCOM_M0_RENDERER_PROBE_READY");
        let mut previous = 8;
        // Read a passive diagnostic, one bounded callback at a time; no DOM interaction.
        for _ in 0..28 {
            let (tx, rx) = sync_channel(1);
            if view.eval_with_callback(
                "window.__phaircomHostedNativeRendererProbe?.() ?? -1",
                move |result| {
                    let parsed = result.trim().parse::<u8>().ok().filter(|n| *n <= 7);
                    let _ = tx.try_send(parsed);
                },
            ).is_err() {
                println!("PHAIRCOM_M0_RENDERER_PROBE_READ_ERROR");
                return;
            }
            let Ok(Some(value)) = rx.recv_timeout(Duration::from_millis(450)) else {
                println!("PHAIRCOM_M0_RENDERER_PROBE_READ_ERROR");
                return;
            };
            if value != previous {
                println!("PHAIRCOM_M0_RENDERER_PROBE_MASK:{value}");
                previous = value;
            }
            if value == 7 {
                return;
            }
            std::thread::sleep(Duration::from_millis(350));
        }
    });
}
