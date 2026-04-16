use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RepoInfo {
    pub org: String,
    pub name: String,
    pub description: Option<String>,
    pub language: Option<String>,
    pub stars: u32,
    pub updated_at: String,
    pub default_branch: String,
    pub file_count: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FileNode {
    pub path: String,
    pub is_dir: bool,
    pub size_bytes: u64,
    pub language: Option<String>,
    pub descendant_count: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ImportEdge {
    pub source_path: String,
    pub target_path: String,
    pub imported_names: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RepoGraph {
    pub nodes: Vec<FileNode>,
    pub edges: Vec<ImportEdge>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SyncProgress {
    pub current: u32,
    pub total: u32,
    pub repo_name: String,
    pub status: String,
}
