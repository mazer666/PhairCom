fn main() {
    let builder = tauri::Builder::default();

    #[cfg(all(any(target_os = "linux", target_os = "macos"), debug_assertions))]
    let builder = if std::env::var_os("PHAIRCOM_M0_START_PROBE").is_some() {
        builder.on_page_load(|_webview, payload| {
            let url = payload.url();
            if matches!(payload.event(), tauri::webview::PageLoadEvent::Finished)
                && url.scheme() == "tauri"
                && url.host_str() == Some("localhost")
                && matches!(url.path(), "" | "/" | "/index.html")
            {
                println!("PHAIRCOM_M0_EMBEDDED_PAGE_FINISHED");
            }
        })
    } else {
        builder
    };

    builder
        .run(tauri::generate_context!())
        .expect("PhairCom desktop test application could not start");
}
