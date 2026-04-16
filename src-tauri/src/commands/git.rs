use crate::models::FileNode;
use crate::services;

#[tauri::command]
pub async fn clone_repo(org: String, name: String) -> Result<(), String> {
    services::git::clone_or_pull(&org, &name).await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_file_tree(org: String, name: String) -> Result<Vec<FileNode>, String> {
    let org_c = org.clone();
    let name_c = name.clone();
    tokio::task::spawn_blocking(move || {
        services::git::get_file_tree(&org_c, &name_c)
    }).await.map_err(|e| e.to_string())?.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn sync_all(app: tauri::AppHandle) -> Result<(), String> {
    services::git::sync_all(app).await.map_err(|e| e.to_string())
}
