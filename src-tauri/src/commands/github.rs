use crate::models::RepoInfo;
use crate::services;

#[tauri::command]
pub async fn list_orgs() -> Result<Vec<String>, String> {
    services::github::list_orgs().await.map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn list_repos(org: Option<String>) -> Result<Vec<RepoInfo>, String> {
    services::github::list_repos(org).await.map_err(|e| e.to_string())
}
