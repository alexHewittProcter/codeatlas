use crate::models::ImportEdge;
use std::path::PathBuf;
use walkdir::WalkDir;

fn repos_dir() -> PathBuf {
    let mut path = dirs::home_dir().expect("no home dir");
    path.push(".codeatlas");
    path.push("repos");
    path
}

pub fn parse_imports(org: &str, name: &str) -> Result<Vec<ImportEdge>, Box<dyn std::error::Error + Send + Sync>> {
    let repo_path = repos_dir().join(org).join(name);
    if !repo_path.exists() {
        return Err(format!("repo not cloned: {}/{}", org, name).into());
    }

    let mut edges = Vec::new();
    let skip_dirs = [".git", "node_modules", ".next", "dist", "build", "target", ".vite", "__pycache__", ".cache"];

    for entry in WalkDir::new(&repo_path).into_iter().filter_entry(|e| {
        let name = e.file_name().to_string_lossy();
        !skip_dirs.iter().any(|d| name == *d)
    }) {
        let entry = entry?;
        if entry.file_type().is_dir() {
            continue;
        }

        let file_path = entry.path();
        let relative = file_path.strip_prefix(&repo_path)?;
        let rel_str = relative.to_string_lossy().to_string();
        let ext = file_path.extension().and_then(|e| e.to_str()).unwrap_or("");

        let content = match std::fs::read_to_string(file_path) {
            Ok(c) => c,
            Err(_) => continue, // Skip binary files
        };

        let file_imports = match ext {
            "ts" | "tsx" | "js" | "jsx" | "mjs" | "cjs" => parse_js_ts_imports(&content, &rel_str, &repo_path),
            "py" => parse_python_imports(&content, &rel_str),
            "go" => parse_go_imports(&content, &rel_str),
            "rs" => parse_rust_imports(&content, &rel_str),
            "java" => parse_java_imports(&content, &rel_str),
            "rb" => parse_ruby_imports(&content, &rel_str),
            _ => Vec::new(),
        };

        edges.extend(file_imports);
    }

    Ok(edges)
}

fn parse_js_ts_imports(content: &str, source_path: &str, repo_path: &std::path::Path) -> Vec<ImportEdge> {
    let mut edges = Vec::new();
    let source_dir = std::path::Path::new(source_path).parent().unwrap_or(std::path::Path::new(""));

    for line in content.lines() {
        let trimmed = line.trim();

        // import { x, y } from './module'
        // import x from './module'
        // import './module'
        // const x = require('./module')
        // export { x } from './module'
        let from_path = extract_js_import_path(trimmed);
        if let Some(import_path) = from_path {
            // Only handle relative imports
            if !import_path.starts_with('.') {
                continue;
            }

            let names = extract_js_imported_names(trimmed);
            let resolved = resolve_js_path(&import_path, source_dir, repo_path);
            if let Some(target) = resolved {
                edges.push(ImportEdge {
                    source_path: source_path.to_string(),
                    target_path: target,
                    imported_names: names,
                });
            }
        }
    }

    edges
}

fn extract_js_import_path(line: &str) -> Option<String> {
    // Match: from 'path' or from "path"
    if let Some(idx) = line.find("from ") {
        let rest = &line[idx + 5..];
        return extract_quoted_string(rest);
    }
    // Match: require('path') or require("path")
    if let Some(idx) = line.find("require(") {
        let rest = &line[idx + 8..];
        return extract_quoted_string(rest);
    }
    // Match: import 'path' or import "path" (side-effect import)
    if line.starts_with("import ") && !line.contains("from") {
        let rest = &line[7..];
        return extract_quoted_string(rest);
    }
    None
}

fn extract_quoted_string(s: &str) -> Option<String> {
    let s = s.trim();
    let (quote, rest) = if s.starts_with('\'') {
        ('\'', &s[1..])
    } else if s.starts_with('"') {
        ('"', &s[1..])
    } else {
        return None;
    };
    rest.find(quote).map(|end| rest[..end].to_string())
}

fn extract_js_imported_names(line: &str) -> Vec<String> {
    let mut names = Vec::new();
    // Extract names from { x, y, z }
    if let Some(start) = line.find('{') {
        if let Some(end) = line.find('}') {
            let inner = &line[start + 1..end];
            for name in inner.split(',') {
                let name = name.trim();
                // Handle "x as y" -> take "x"
                let actual = name.split(" as ").next().unwrap_or(name).trim();
                if !actual.is_empty() {
                    names.push(actual.to_string());
                }
            }
        }
    }
    // Default import
    if line.starts_with("import ") && !line.starts_with("import {") && !line.starts_with("import *") && !line.starts_with("import type") {
        let rest = &line[7..];
        if let Some(from_idx) = rest.find(" from") {
            let default_name = rest[..from_idx].trim();
            if !default_name.is_empty() && !default_name.starts_with('{') {
                // Handle "Name, { ... }" -> take "Name"
                let name = default_name.split(',').next().unwrap_or(default_name).trim();
                if !name.is_empty() {
                    names.push(name.to_string());
                }
            }
        }
    }
    names
}

fn resolve_js_path(import_path: &str, source_dir: &std::path::Path, repo_path: &std::path::Path) -> Option<String> {
    let resolved = source_dir.join(import_path);
    let extensions = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs"];
    let index_files = ["index.ts", "index.tsx", "index.js", "index.jsx"];

    for ext in &extensions {
        let candidate = format!("{}{}", resolved.to_string_lossy(), ext);
        let full = repo_path.join(&candidate);
        if full.is_file() {
            return Some(candidate);
        }
    }

    // Try as directory with index file
    for index in &index_files {
        let candidate = resolved.join(index);
        let candidate_str = candidate.to_string_lossy().to_string();
        let full = repo_path.join(&candidate_str);
        if full.is_file() {
            return Some(candidate_str);
        }
    }

    None
}

fn parse_python_imports(content: &str, source_path: &str) -> Vec<ImportEdge> {
    let mut edges = Vec::new();
    let source_dir = std::path::Path::new(source_path).parent().unwrap_or(std::path::Path::new(""));

    for line in content.lines() {
        let trimmed = line.trim();

        if trimmed.starts_with("from .") {
            // from .module import x, y
            if let Some(rest) = trimmed.strip_prefix("from ") {
                if let Some(import_idx) = rest.find(" import ") {
                    let module = &rest[..import_idx];
                    let names_str = &rest[import_idx + 8..];
                    let names: Vec<String> = names_str.split(',').map(|n| n.trim().to_string()).filter(|n| !n.is_empty()).collect();
                    let target = resolve_python_relative(module, source_dir);
                    if let Some(target) = target {
                        edges.push(ImportEdge {
                            source_path: source_path.to_string(),
                            target_path: target,
                            imported_names: names,
                        });
                    }
                }
            }
        }
    }

    edges
}

fn resolve_python_relative(module: &str, source_dir: &std::path::Path) -> Option<String> {
    let stripped = module.trim_start_matches('.');
    let dots = module.len() - stripped.len();
    let mut base = source_dir.to_path_buf();
    for _ in 1..dots {
        base = base.parent()?.to_path_buf();
    }
    let module_path = stripped.replace('.', "/");
    let candidate = base.join(&module_path);
    Some(format!("{}.py", candidate.to_string_lossy()))
}

fn parse_go_imports(content: &str, source_path: &str) -> Vec<ImportEdge> {
    // Go imports are package-level, not file-relative. Skip for v1.
    let _ = (content, source_path);
    Vec::new()
}

fn parse_rust_imports(content: &str, source_path: &str) -> Vec<ImportEdge> {
    // Rust uses mod/use which are module-level. Basic extraction.
    let mut edges = Vec::new();
    let source_dir = std::path::Path::new(source_path).parent().unwrap_or(std::path::Path::new(""));

    for line in content.lines() {
        let trimmed = line.trim();
        if trimmed.starts_with("mod ") && trimmed.ends_with(';') {
            let mod_name = trimmed.strip_prefix("mod ").unwrap().strip_suffix(';').unwrap().trim();
            // Could be mod_name.rs or mod_name/mod.rs
            let candidate = source_dir.join(format!("{}.rs", mod_name));
            edges.push(ImportEdge {
                source_path: source_path.to_string(),
                target_path: candidate.to_string_lossy().to_string(),
                imported_names: vec![mod_name.to_string()],
            });
        }
    }

    edges
}

fn parse_java_imports(content: &str, source_path: &str) -> Vec<ImportEdge> {
    let mut edges = Vec::new();
    for line in content.lines() {
        let trimmed = line.trim();
        if trimmed.starts_with("import ") && trimmed.ends_with(';') {
            let import_path = trimmed.strip_prefix("import ").unwrap()
                .strip_suffix(';').unwrap()
                .replace("static ", "")
                .trim().to_string();
            // Convert package.Class to path
            let file_path = import_path.replace('.', "/") + ".java";
            let class_name = import_path.rsplit('.').next().unwrap_or(&import_path).to_string();
            edges.push(ImportEdge {
                source_path: source_path.to_string(),
                target_path: file_path,
                imported_names: vec![class_name],
            });
        }
    }
    edges
}

fn parse_ruby_imports(content: &str, source_path: &str) -> Vec<ImportEdge> {
    let mut edges = Vec::new();
    for line in content.lines() {
        let trimmed = line.trim();
        // require_relative './module'
        if trimmed.starts_with("require_relative ") {
            let rest = &trimmed[17..];
            if let Some(path) = extract_quoted_string(rest) {
                let source_dir = std::path::Path::new(source_path).parent().unwrap_or(std::path::Path::new(""));
                let target = source_dir.join(&path);
                edges.push(ImportEdge {
                    source_path: source_path.to_string(),
                    target_path: format!("{}.rb", target.to_string_lossy()),
                    imported_names: vec![],
                });
            }
        }
    }
    edges
}
