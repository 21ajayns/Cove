use tauri_plugin_sql::{Builder as SqlBuilder};

// The database file is created in the app's data folder the first time it is opened.
// Tables are created by the app itself (src/lib/db/migrations.ts), so the same
// schema code runs in the browser and in the app.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(SqlBuilder::default().build())
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("error while running Cove");
}