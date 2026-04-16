mod commands;
mod services;
mod models;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            commands::github::list_orgs,
            commands::github::list_repos,
            commands::git::clone_repo,
            commands::git::get_file_tree,
            commands::git::sync_all,
            commands::cache::get_cached_repos,
            commands::parser::parse_imports,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
