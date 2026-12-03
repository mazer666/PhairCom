#[cfg(target_os = "android")]
use tauri::{plugin::PluginHandle, AppHandle, Manager, Wry};

#[cfg(target_os = "android")]
struct AndroidSpeech(PluginHandle<Wry>);

#[cfg(target_os = "android")]
struct AndroidPrint(PluginHandle<Wry>);

#[cfg(target_os = "android")]
#[tauri::command]
async fn open_a4_print(app: AppHandle) -> Result<String, String> {
    let Some(print) = app.try_state::<AndroidPrint>() else {
        return Ok("unavailable".into());
    };
    print.0.run_mobile_plugin_async("openA4", ()).await.map_err(|_| "unavailable".into())
}

#[cfg(target_os = "android")]
async fn speech_call(app: AppHandle, method: &str, slot: u8) -> Result<String, String> {
    let Some(speech) = app.try_state::<AndroidSpeech>() else {
        return Ok("unavailable".into());
    };
    speech.0.run_mobile_plugin_async(method, slot).await.map_err(|_| "unavailable".into())
}

#[cfg(target_os = "android")]
#[tauri::command]
async fn speech_prepare(app: AppHandle) -> Result<String, String> {
    speech_call(app, "prepare", 0).await
}

#[cfg(target_os = "android")]
#[tauri::command]
async fn speak_slot(app: AppHandle, slot: u8) -> Result<String, String> {
    if slot >= 16 { return Ok("unavailable".into()); }
    speech_call(app, "speak", slot).await
}

#[cfg(target_os = "android")]
#[tauri::command]
async fn speech_stop(app: AppHandle) -> Result<String, String> {
    speech_call(app, "stop", 0).await
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();
    #[cfg(target_os = "android")]
    let builder = builder
        .plugin(tauri::plugin::Builder::<Wry>::new("phaircom-speech").setup(|app, api| {
            // Do not block the communication board if the speech plugin cannot initialize.
            if let Ok(plugin) = api.register_android_plugin("org.phaircom.m0spike", "SpeechPlugin") {
                app.manage(AndroidSpeech(plugin));
            }
            Ok(())
        }).build())
        .plugin(tauri::plugin::Builder::<Wry>::new("phaircom-print").setup(|app, api| {
            if let Ok(plugin) = api.register_android_plugin("org.phaircom.m0spike", "PrintPlugin") {
                app.manage(AndroidPrint(plugin));
            }
            Ok(())
        }).build())
        .invoke_handler(tauri::generate_handler![speech_prepare, speak_slot, speech_stop, open_a4_print]);

    builder.run(tauri::generate_context!())
        .expect("PhairCom test application could not start");
}
