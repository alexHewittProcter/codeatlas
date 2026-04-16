use crate::models::{FileNode, ImportEdge, RepoInfo};
use rusqlite::{params, Connection};
use std::sync::Mutex;
use std::path::PathBuf;

fn db_path() -> PathBuf {
    let mut path = dirs::home_dir().expect("no home dir");
    path.push(".codeatlas");
    std::fs::create_dir_all(&path).ok();
    path.push("cache.db");
    path
}

fn get_connection() -> Result<Connection, rusqlite::Error> {
    let conn = Connection::open(db_path())?;
    conn.execute_batch("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;")?;
    Ok(conn)
}

static INIT: std::sync::Once = std::sync::Once::new();
static DB: std::sync::OnceLock<Mutex<Connection>> = std::sync::OnceLock::new();

pub fn init_db() -> Result<(), Box<dyn std::error::Error>> {
    let conn = get_connection()?;
    conn.execute_batch(
        "CREATE TABLE IF NOT EXISTS repos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            org TEXT NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            language TEXT,
            stars INTEGER DEFAULT 0,
            updated_at TEXT,
            default_branch TEXT DEFAULT 'main',
            file_count INTEGER,
            last_synced_at TEXT,
            UNIQUE(org, name)
        );
        CREATE TABLE IF NOT EXISTS file_nodes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            repo_id INTEGER NOT NULL REFERENCES repos(id) ON DELETE CASCADE,
            path TEXT NOT NULL,
            is_dir INTEGER NOT NULL DEFAULT 0,
            size_bytes INTEGER DEFAULT 0,
            language TEXT,
            descendant_count INTEGER DEFAULT 0,
            UNIQUE(repo_id, path)
        );
        CREATE TABLE IF NOT EXISTS import_edges (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            repo_id INTEGER NOT NULL REFERENCES repos(id) ON DELETE CASCADE,
            source_path TEXT NOT NULL,
            target_path TEXT NOT NULL,
            imported_names TEXT DEFAULT '[]'
        );
        CREATE INDEX IF NOT EXISTS idx_file_nodes_repo ON file_nodes(repo_id);
        CREATE INDEX IF NOT EXISTS idx_import_edges_repo ON import_edges(repo_id);",
    )?;
    DB.get_or_init(|| Mutex::new(conn));
    Ok(())
}

fn with_db<F, T>(f: F) -> Result<T, Box<dyn std::error::Error>>
where
    F: FnOnce(&Connection) -> Result<T, Box<dyn std::error::Error>>,
{
    INIT.call_once(|| { init_db().expect("failed to init db"); });
    let db = DB.get().expect("db not initialized");
    let conn = db.lock().map_err(|e| format!("lock error: {}", e))?;
    f(&conn)
}

pub fn upsert_repo(repo: &RepoInfo) -> Result<(), Box<dyn std::error::Error>> {
    with_db(|conn| {
        conn.execute(
            "INSERT INTO repos (org, name, description, language, stars, updated_at, default_branch, file_count, last_synced_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, datetime('now'))
             ON CONFLICT(org, name) DO UPDATE SET
                description=excluded.description, language=excluded.language,
                stars=excluded.stars, updated_at=excluded.updated_at,
                default_branch=excluded.default_branch, file_count=excluded.file_count,
                last_synced_at=datetime('now')",
            params![repo.org, repo.name, repo.description, repo.language, repo.stars, repo.updated_at, repo.default_branch, repo.file_count],
        )?;
        Ok(())
    })
}

pub fn get_cached_repos() -> Result<Vec<RepoInfo>, Box<dyn std::error::Error>> {
    with_db(|conn| {
        let mut stmt = conn.prepare(
            "SELECT org, name, description, language, stars, updated_at, default_branch, file_count FROM repos"
        )?;
        let repos = stmt.query_map([], |row| {
            Ok(RepoInfo {
                org: row.get(0)?,
                name: row.get(1)?,
                description: row.get(2)?,
                language: row.get(3)?,
                stars: row.get(4)?,
                updated_at: row.get::<_, Option<String>>(5)?.unwrap_or_default(),
                default_branch: row.get::<_, Option<String>>(6)?.unwrap_or_else(|| "main".to_string()),
                file_count: row.get(7)?,
            })
        })?.collect::<Result<Vec<_>, _>>()?;
        Ok(repos)
    })
}

pub fn get_repo_id(org: &str, name: &str) -> Result<i64, Box<dyn std::error::Error>> {
    with_db(|conn| {
        let id: i64 = conn.query_row(
            "SELECT id FROM repos WHERE org = ?1 AND name = ?2",
            params![org, name],
            |row| row.get(0),
        )?;
        Ok(id)
    })
}

pub fn store_file_nodes(repo_id: i64, nodes: &[FileNode]) -> Result<(), Box<dyn std::error::Error>> {
    with_db(|conn| {
        conn.execute("DELETE FROM file_nodes WHERE repo_id = ?1", params![repo_id])?;
        let mut stmt = conn.prepare(
            "INSERT INTO file_nodes (repo_id, path, is_dir, size_bytes, language, descendant_count)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6)"
        )?;
        for node in nodes {
            stmt.execute(params![repo_id, node.path, node.is_dir, node.size_bytes, node.language, node.descendant_count])?;
        }
        Ok(())
    })
}

pub fn store_import_edges(repo_id: i64, edges: &[ImportEdge]) -> Result<(), Box<dyn std::error::Error>> {
    with_db(|conn| {
        conn.execute("DELETE FROM import_edges WHERE repo_id = ?1", params![repo_id])?;
        let mut stmt = conn.prepare(
            "INSERT INTO import_edges (repo_id, source_path, target_path, imported_names)
             VALUES (?1, ?2, ?3, ?4)"
        )?;
        for edge in edges {
            let names_json = serde_json::to_string(&edge.imported_names)?;
            stmt.execute(params![repo_id, edge.source_path, edge.target_path, names_json])?;
        }
        Ok(())
    })
}

pub fn get_file_nodes(repo_id: i64) -> Result<Vec<FileNode>, Box<dyn std::error::Error>> {
    with_db(|conn| {
        let mut stmt = conn.prepare(
            "SELECT path, is_dir, size_bytes, language, descendant_count FROM file_nodes WHERE repo_id = ?1"
        )?;
        let nodes = stmt.query_map(params![repo_id], |row| {
            Ok(FileNode {
                path: row.get(0)?,
                is_dir: row.get(1)?,
                size_bytes: row.get(2)?,
                language: row.get(3)?,
                descendant_count: row.get(4)?,
            })
        })?.collect::<Result<Vec<_>, _>>()?;
        Ok(nodes)
    })
}

pub fn get_import_edges(repo_id: i64) -> Result<Vec<ImportEdge>, Box<dyn std::error::Error>> {
    with_db(|conn| {
        let mut stmt = conn.prepare(
            "SELECT source_path, target_path, imported_names FROM import_edges WHERE repo_id = ?1"
        )?;
        let edges = stmt.query_map(params![repo_id], |row| {
            let names_json: String = row.get(2)?;
            let imported_names: Vec<String> = serde_json::from_str(&names_json).unwrap_or_default();
            Ok(ImportEdge {
                source_path: row.get(0)?,
                target_path: row.get(1)?,
                imported_names,
            })
        })?.collect::<Result<Vec<_>, _>>()?;
        Ok(edges)
    })
}
