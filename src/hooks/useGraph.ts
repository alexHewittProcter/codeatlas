import { useState, useCallback } from "react";
import type { RepoInfo, FileNode, ImportEdge } from "../lib/tauri";

export type ViewMode = "overview" | "repo";

interface GraphState {
  viewMode: ViewMode;
  repos: RepoInfo[];
  selectedRepo: RepoInfo | null;
  fileNodes: FileNode[];
  importEdges: ImportEdge[];
  loading: boolean;
  error: string | null;
}

export function useGraph() {
  const [state, setState] = useState<GraphState>({
    viewMode: "overview",
    repos: [],
    selectedRepo: null,
    fileNodes: [],
    importEdges: [],
    loading: false,
    error: null,
  });

  const setRepos = useCallback((repos: RepoInfo[]) => {
    setState((s) => ({ ...s, repos }));
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setState((s) => ({ ...s, loading }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setState((s) => ({ ...s, error }));
  }, []);

  const drillIntoRepo = useCallback(
    (repo: RepoInfo, fileNodes: FileNode[], importEdges: ImportEdge[]) => {
      setState((s) => ({
        ...s,
        viewMode: "repo",
        selectedRepo: repo,
        fileNodes,
        importEdges,
        loading: false,
      }));
    },
    [],
  );

  const goBack = useCallback(() => {
    setState((s) => ({
      ...s,
      viewMode: "overview",
      selectedRepo: null,
      fileNodes: [],
      importEdges: [],
    }));
  }, []);

  return { ...state, setRepos, setLoading, setError, drillIntoRepo, goBack };
}
