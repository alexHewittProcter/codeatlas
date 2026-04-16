import { useEffect, useCallback, useState, useMemo } from "react";
import GraphCanvas from "./components/GraphCanvas";
import Breadcrumbs from "./components/Breadcrumbs";
import SyncStatus from "./components/SyncStatus";
import DetailSidebar from "./components/DetailSidebar";
import SearchBar from "./components/SearchBar";
import { useGraph } from "./hooks/useGraph";
import { useSync } from "./hooks/useSync";
import {
  listOrgs,
  listRepos,
  cloneRepo,
  getFileTree,
  parseImports,
  syncAll,
} from "./lib/tauri";
import type { RepoInfo } from "./lib/tauri";

function App() {
  const graph = useGraph();
  const { progress, syncing } = useSync();
  const [selectedFile, setSelectedFile] = useState<Record<string, unknown> | null>(null);

  // Fetch repos on mount
  useEffect(() => {
    async function load() {
      graph.setLoading(true);
      try {
        const orgs = await listOrgs();
        const personalRepos = await listRepos();
        let allRepos = [...personalRepos];

        for (const org of orgs) {
          try {
            const orgRepos = await listRepos(org);
            allRepos = [...allRepos, ...orgRepos];
          } catch (e) {
            console.warn(`Failed to fetch repos for ${org}:`, e);
          }
        }

        // Deduplicate by org/name
        const seen = new Set<string>();
        allRepos = allRepos.filter((r) => {
          const key = `${r.org}/${r.name}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        graph.setRepos(allRepos);

        // Start background sync
        syncAll().catch((e) => console.warn("sync failed:", e));
      } catch (e) {
        graph.setError(String(e));
      } finally {
        graph.setLoading(false);
      }
    }
    load();
  }, []);

  const handleRepoClick = useCallback(
    async (repo: RepoInfo) => {
      graph.setLoading(true);
      graph.setError(null);
      try {
        await cloneRepo(repo.org, repo.name);
        const [nodes, edges] = await Promise.all([
          getFileTree(repo.org, repo.name),
          parseImports(repo.org, repo.name),
        ]);
        graph.drillIntoRepo(repo, nodes, edges);
      } catch (e) {
        graph.setError(String(e));
        graph.setLoading(false);
      }
    },
    [graph],
  );

  const handleFileClick = useCallback((data: Record<string, unknown>) => {
    setSelectedFile(data);
  }, []);

  const handleGoBack = useCallback(() => {
    graph.goBack();
    setSelectedFile(null);
  }, [graph]);

  // Search items
  const searchItems = useMemo(() => {
    if (graph.viewMode === "overview") {
      return graph.repos.map((r) => ({
        id: `${r.org}/${r.name}`,
        label: `${r.org}/${r.name}`,
        type: "repo",
      }));
    }
    return graph.fileNodes.map((n) => ({
      id: n.path,
      label: n.path,
      type: n.is_dir ? "dir" : "file",
    }));
  }, [graph.viewMode, graph.repos, graph.fileNodes]);

  const handleSearchSelect = useCallback((_id: string) => {
    // The graph canvas will handle pan-to-fit via cytoscape
    // For now, this just closes the search
  }, []);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      <Breadcrumbs selectedRepo={graph.selectedRepo} onGoBack={handleGoBack} />

      <div style={{ position: "absolute", top: 40, left: 0, right: 0, bottom: 0 }}>
        <GraphCanvas
          viewMode={graph.viewMode}
          repos={graph.repos}
          fileNodes={graph.fileNodes}
          importEdges={graph.importEdges}
          onRepoClick={handleRepoClick}
          onFileClick={handleFileClick}
        />
      </div>

      <SearchBar items={searchItems} onSelect={handleSearchSelect} />
      <SyncStatus progress={progress} syncing={syncing} />
      <DetailSidebar nodeData={selectedFile} onClose={() => setSelectedFile(null)} />

      {graph.loading && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            color: "#63b3ed",
            fontFamily: "'SF Mono', 'Fira Code', monospace",
            fontSize: 14,
            zIndex: 20,
          }}
        >
          {graph.viewMode === "overview" ? "Loading repos..." : "Cloning & parsing..."}
        </div>
      )}

      {graph.error && (
        <div
          style={{
            position: "absolute",
            top: 50,
            left: 16,
            padding: "8px 14px",
            background: "rgba(252, 129, 129, 0.1)",
            border: "1px solid rgba(252, 129, 129, 0.3)",
            borderRadius: 8,
            color: "#fc8181",
            fontFamily: "'SF Mono', 'Fira Code', monospace",
            fontSize: 11,
            zIndex: 20,
            maxWidth: 400,
          }}
        >
          {graph.error}
        </div>
      )}
    </div>
  );
}

export default App;
