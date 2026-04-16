use crate::models::{FileNode, SyncProgress};
use crate::services::{db, github};
use std::path::PathBuf;
use tauri::Emitter;
use walkdir::WalkDir;

fn repos_dir() -> PathBuf {
    let mut path = dirs::home_dir().expect("no home dir");
    path.push(".codeatlas");
    path.push("repos");
    std::fs::create_dir_all(&path).ok();
    path
}

fn repo_path(org: &str, name: &str) -> PathBuf {
    let mut path = repos_dir();
    path.push(org);
    path.push(name);
    path
}

pub async fn clone_or_pull(org: &str, name: &str) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let path = repo_path(org, name);
    let org = org.to_string();
    let name = name.to_string();
    let token = get_gh_token().await?;

    tokio::task::spawn_blocking(move || {
        if path.join(".git").exists() {
            pull_repo(&path, &token)
        } else {
            clone_repo(&path, &org, &name, &token)
        }
    }).await?
}

fn clone_repo(path: &PathBuf, org: &str, name: &str, token: &str) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    std::fs::create_dir_all(path)?;
    let url = format!("https://github.com/{}/{}.git", org, name);
    let token = token.to_string();
    let mut callbacks = git2::RemoteCallbacks::new();
    callbacks.credentials(move |_url, _username, _allowed| {
        git2::Cred::userpass_plaintext("x-access-token", &token)
    });
    let mut fetch_opts = git2::FetchOptions::new();
    fetch_opts.remote_callbacks(callbacks);
    fetch_opts.depth(1);
    let mut builder = git2::build::RepoBuilder::new();
    builder.fetch_options(fetch_opts);
    builder.clone(&url, path)?;
    Ok(())
}

fn pull_repo(path: &PathBuf, token: &str) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let repo = git2::Repository::open(path)?;
    let mut remote = repo.find_remote("origin")?;
    let token = token.to_string();
    let mut callbacks = git2::RemoteCallbacks::new();
    callbacks.credentials(move |_url, _username, _allowed| {
        git2::Cred::userpass_plaintext("x-access-token", &token)
    });
    let mut fetch_opts = git2::FetchOptions::new();
    fetch_opts.remote_callbacks(callbacks);
    remote.fetch(&["refs/heads/*:refs/remotes/origin/*"], Some(&mut fetch_opts), None)?;

    // Fast-forward
    if let Ok(fetch_head) = repo.find_reference("FETCH_HEAD") {
        let fetch_commit = repo.reference_to_annotated_commit(&fetch_head)?;
        if let Ok(head_ref) = repo.head() {
            let head_name = head_ref.name().unwrap_or("refs/heads/main");
            repo.reference(head_name, fetch_commit.id(), true, "fast-forward")?;
            repo.checkout_head(Some(git2::build::CheckoutBuilder::default().force()))?;
        }
    }
    Ok(())
}

async fn get_gh_token() -> Result<String, Box<dyn std::error::Error + Send + Sync>> {
    let output = tokio::process::Command::new("gh")
        .args(["auth", "token"])
        .output()
        .await?;
    Ok(String::from_utf8(output.stdout)?.trim().to_string())
}

pub fn get_file_tree(org: &str, name: &str) -> Result<Vec<FileNode>, Box<dyn std::error::Error + Send + Sync>> {
    let path = repo_path(org, name);
    if !path.exists() {
        return Err(format!("repo not cloned: {}/{}", org, name).into());
    }

    let mut nodes: Vec<FileNode> = Vec::new();
    let skip_dirs = [".git", "node_modules", ".next", "dist", "build", "target", ".vite", "__pycache__", ".cache"];

    for entry in WalkDir::new(&path).into_iter().filter_entry(|e| {
        let name = e.file_name().to_string_lossy();
        !skip_dirs.iter().any(|d| name == *d)
    }) {
        let entry = entry?;
        let relative = entry.path().strip_prefix(&path)?;
        let rel_str = relative.to_string_lossy().to_string();

        if rel_str.is_empty() {
            continue;
        }

        let is_dir = entry.file_type().is_dir();
        let size = if is_dir { 0 } else { entry.metadata()?.len() };
        let language = if is_dir { None } else { detect_language(&rel_str) };

        nodes.push(FileNode {
            path: rel_str,
            is_dir,
            size_bytes: size,
            language,
            descendant_count: 0,
        });
    }

    // Compute descendant counts
    let dir_paths: Vec<String> = nodes.iter()
        .filter(|n| n.is_dir)
        .map(|n| n.path.clone())
        .collect();

    for dir_path in &dir_paths {
        let prefix = format!("{}/", dir_path);
        let count = nodes.iter()
            .filter(|n| !n.is_dir && n.path.starts_with(&prefix))
            .count() as u32;
        if let Some(node) = nodes.iter_mut().find(|n| n.path == *dir_path) {
            node.descendant_count = count;
        }
    }

    Ok(nodes)
}

fn detect_language(path: &str) -> Option<String> {
    let ext = path.rsplit('.').next()?;
    match ext {
        "ts" | "tsx" => Some("TypeScript".to_string()),
        "js" | "jsx" | "mjs" | "cjs" => Some("JavaScript".to_string()),
        "py" => Some("Python".to_string()),
        "rs" => Some("Rust".to_string()),
        "go" => Some("Go".to_string()),
        "java" => Some("Java".to_string()),
        "c" | "h" => Some("C".to_string()),
        "cpp" | "cc" | "cxx" | "hpp" => Some("C++".to_string()),
        "rb" => Some("Ruby".to_string()),
        "php" => Some("PHP".to_string()),
        "swift" => Some("Swift".to_string()),
        "kt" | "kts" => Some("Kotlin".to_string()),
        "json" => Some("JSON".to_string()),
        "yaml" | "yml" => Some("YAML".to_string()),
        "md" => Some("Markdown".to_string()),
        "css" | "scss" | "less" => Some("CSS".to_string()),
        "html" => Some("HTML".to_string()),
        "sql" => Some("SQL".to_string()),
        "sh" | "bash" | "zsh" => Some("Shell".to_string()),
        _ => None,
    }
}

pub async fn sync_all(app: tauri::AppHandle) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    let orgs = github::list_orgs().await.unwrap_or_default();
    let mut all_repos = github::list_repos(None).await.map_err(|e| -> Box<dyn std::error::Error + Send + Sync> { e.to_string().into() })?;
    for org in &orgs {
        if let Ok(org_repos) = github::list_repos(Some(org.clone())).await {
            all_repos.extend(org_repos);
        }
    }

    let total = all_repos.len() as u32;

    for (i, repo) in all_repos.iter().enumerate() {
        let progress = SyncProgress {
            current: i as u32 + 1,
            total,
            repo_name: format!("{}/{}", repo.org, repo.name),
            status: "cloning".to_string(),
        };
        let _ = app.emit("sync-progress", &progress);

        if let Err(e) = clone_or_pull(&repo.org, &repo.name).await {
            eprintln!("failed to sync {}/{}: {}", repo.org, repo.name, e);
            continue;
        }

        let file_count = get_file_tree(&repo.org, &repo.name)
            .map(|nodes| nodes.iter().filter(|n| !n.is_dir).count() as u32)
            .ok();

        let mut repo_with_count = repo.clone();
        repo_with_count.file_count = file_count;
        db::upsert_repo(&repo_with_count).ok();
    }

    let _ = app.emit("sync-complete", ());
    Ok(())
}
