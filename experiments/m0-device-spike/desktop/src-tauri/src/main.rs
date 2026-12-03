fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("PhairCom desktop test application could not start");
}
