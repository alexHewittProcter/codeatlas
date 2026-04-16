use crate::models::RepoInfo;
use crate::services;

#[tauri::command]
pub async fn get_cached_repos() -> Result<Vec<RepoInfo>, String> {
    services::db::get_cached_repos().map_err(|e| e.to_string())
}
