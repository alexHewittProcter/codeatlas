use crate::models::ImportEdge;
use crate::services;

#[tauri::command]
pub async fn parse_imports(org: String, name: String) -> Result<Vec<ImportEdge>, String> {
    let org_c = org.clone();
    let name_c = name.clone();
    tokio::task::spawn_blocking(move || {
        services::parser::parse_imports(&org_c, &name_c)
    }).await.map_err(|e| e.to_string())?.map_err(|e| e.to_string())
}
