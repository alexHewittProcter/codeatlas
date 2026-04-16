import { invoke } from "@tauri-apps/api/core";

export interface RepoInfo {
  org: string;
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  updated_at: string;
  default_branch: string;
  file_count: number | null;
}

export interface FileNode {
  path: string;
  is_dir: boolean;
  size_bytes: number;
  language: string | null;
  descendant_count: number;
}

export interface ImportEdge {
  source_path: string;
  target_path: string;
  imported_names: string[];
}

export interface SyncProgress {
  current: number;
  total: number;
  repo_name: string;
  status: string;
}

export async function listOrgs(): Promise<string[]> {
  return invoke("list_orgs");
}

export async function listRepos(org?: string): Promise<RepoInfo[]> {
  return invoke("list_repos", { org: org ?? null });
}

export async function cloneRepo(org: string, name: string): Promise<void> {
  return invoke("clone_repo", { org, name });
}

export async function getFileTree(org: string, name: string): Promise<FileNode[]> {
  return invoke("get_file_tree", { org, name });
}

export async function getCachedRepos(): Promise<RepoInfo[]> {
  return invoke("get_cached_repos");
}

export async function syncAll(): Promise<void> {
  return invoke("sync_all");
}

export async function parseImports(org: string, name: string): Promise<ImportEdge[]> {
  return invoke("parse_imports", { org, name });
}
