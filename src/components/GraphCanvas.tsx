import { useRef, useEffect } from "react";
import cytoscape from "cytoscape";
import coseBilkent from "cytoscape-cose-bilkent";
import type { RepoInfo, FileNode, ImportEdge } from "../lib/tauri";
import { overviewStylesheet, repoStylesheet } from "../graph/styles";
import { overviewLayout, repoLayout } from "../graph/layout";
import { buildOverviewElements } from "../graph/overview";
import { buildRepoElements } from "../graph/repo";
import {
  createCollapseState,
  computeCollapseThreshold,
} from "../graph/semantic-zoom";
import type { ViewMode } from "../hooks/useGraph";

cytoscape.use(coseBilkent);

interface Props {
  viewMode: ViewMode;
  repos: RepoInfo[];
  fileNodes: FileNode[];
  importEdges: ImportEdge[];
  onRepoClick: (repo: RepoInfo) => void;
  onFileClick: (nodeData: Record<string, unknown>) => void;
}

export default function GraphCanvas({
  viewMode,
  repos,
  fileNodes,
  importEdges,
  onRepoClick,
  onFileClick,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const collapseRef = useRef(createCollapseState());

  // Initialize cytoscape
  useEffect(() => {
    if (!containerRef.current) return;

    const cy = cytoscape({
      container: containerRef.current,
      style:
        viewMode === "overview" ? overviewStylesheet : repoStylesheet,
      layout: { name: "preset" },
      minZoom: 0.05,
      maxZoom: 10,
      wheelSensitivity: 0.3,
    });

    cy.on("mouseover", "node", (evt) => {
      evt.target.addClass("hover");
      evt.target.connectedEdges().addClass("highlighted");
      containerRef.current!.style.cursor = "pointer";
    });

    cy.on("mouseout", "node", (evt) => {
      evt.target.removeClass("hover");
      evt.target.connectedEdges().removeClass("highlighted");
      containerRef.current!.style.cursor = "default";
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, [viewMode]);

  // Load data when view or data changes
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    cy.elements().remove();

    if (viewMode === "overview" && repos.length > 0) {
      const elements = buildOverviewElements(repos);
      cy.add(elements);
      cy.layout(overviewLayout as cytoscape.LayoutOptions).run();

      // Click handler for repos
      cy.on("tap", "node", (evt) => {
        const repo = repos.find(
          (r) => `${r.org}/${r.name}` === evt.target.id(),
        );
        if (repo) onRepoClick(repo);
      });
    } else if (viewMode === "repo" && fileNodes.length > 0) {
      const elements = buildRepoElements(fileNodes, importEdges);
      cy.add(elements);
      cy.layout(repoLayout as cytoscape.LayoutOptions).run();

      // Reset collapse state
      collapseRef.current = createCollapseState();

      // Semantic zoom on viewport change
      let zoomTimeout: ReturnType<typeof setTimeout>;
      cy.on("zoom pan", () => {
        clearTimeout(zoomTimeout);
        zoomTimeout = setTimeout(() => {
          computeCollapseThreshold(cy, collapseRef.current);
        }, 150);
      });

      // File click handler
      cy.on("tap", "node[type='file']", (evt) => {
        onFileClick(evt.target.data());
      });

      // Initial collapse computation
      setTimeout(() => {
        computeCollapseThreshold(cy, collapseRef.current);
      }, 1000);
    }
  }, [viewMode, repos, fileNodes, importEdges, onRepoClick, onFileClick]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height: "100%",
        background: "#1A202C",
      }}
    />
  );
}
