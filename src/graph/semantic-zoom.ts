import type cytoscape from "cytoscape";

// Minimum viewport area (in rendered pixels) per child node
const MIN_AREA_PER_CHILD = 600;

interface CollapseState {
  collapsed: Set<string>;
  hiddenNodes: Set<string>;
  hiddenEdges: Set<string>;
}

export function createCollapseState(): CollapseState {
  return {
    collapsed: new Set(),
    hiddenNodes: new Set(),
    hiddenEdges: new Set(),
  };
}

export function computeCollapseThreshold(
  cy: cytoscape.Core,
  state: CollapseState,
): void {
  const zoom = cy.zoom();
  const extent = cy.extent();
  const viewportArea = (extent.w / zoom) * (extent.h / zoom);

  const dirNodes = cy.nodes("[type='dir']");
  const newCollapsed = new Set<string>();
  const newHiddenNodes = new Set<string>();
  const newHiddenEdges = new Set<string>();

  // Sort directories by depth (deepest first)
  const sorted = dirNodes.toArray().sort((a, b) => {
    const depthA = (a.data("depth") as number) || 0;
    const depthB = (b.data("depth") as number) || 0;
    return depthB - depthA;
  });

  for (const dir of sorted) {
    const dirId = dir.id();
    const childCount = dir.data("descendantCount") as number || 0;
    const requiredArea = childCount * MIN_AREA_PER_CHILD;

    // Collapse if children need more space than available
    if (requiredArea > viewportArea * 0.3) {
      newCollapsed.add(dirId);

      // Hide all direct children
      const children = cy.nodes().filter((n) => {
        const path = n.id();
        if (!path.startsWith(dirId + "/")) return false;
        // Only direct children (not nested deeper unless those are also collapsed)
        const remainder = path.slice(dirId.length + 1);
        return !remainder.includes("/") || newCollapsed.has(path);
      });

      children.forEach((child) => {
        newHiddenNodes.add(child.id());
      });
    }
  }

  // Hide edges connected to hidden nodes, and aggregate import edges to parent
  cy.edges().forEach((edge) => {
    const srcId = edge.data("source") as string;
    const tgtId = edge.data("target") as string;
    if (newHiddenNodes.has(srcId) || newHiddenNodes.has(tgtId)) {
      newHiddenEdges.add(edge.id());
    }
  });

  // Apply changes with animation
  applyCollapseChanges(cy, state, {
    collapsed: newCollapsed,
    hiddenNodes: newHiddenNodes,
    hiddenEdges: newHiddenEdges,
  });

  // Update state
  state.collapsed = newCollapsed;
  state.hiddenNodes = newHiddenNodes;
  state.hiddenEdges = newHiddenEdges;
}

function applyCollapseChanges(
  cy: cytoscape.Core,
  oldState: CollapseState,
  newState: CollapseState,
): void {
  // Nodes to show (were hidden, now shouldn't be)
  for (const nodeId of oldState.hiddenNodes) {
    if (!newState.hiddenNodes.has(nodeId)) {
      const node = cy.getElementById(nodeId);
      node.style("display", "element");
      node.style("opacity", 0);
      node.animate({ style: { opacity: 1 } }, { duration: 300 });
    }
  }

  // Nodes to hide (weren't hidden, now should be)
  for (const nodeId of newState.hiddenNodes) {
    if (!oldState.hiddenNodes.has(nodeId)) {
      const node = cy.getElementById(nodeId);
      node.animate(
        { style: { opacity: 0 } },
        {
          duration: 200,
          complete: () => node.style("display", "none"),
        },
      );
    }
  }

  // Edges to show/hide
  for (const edgeId of oldState.hiddenEdges) {
    if (!newState.hiddenEdges.has(edgeId)) {
      const edge = cy.getElementById(edgeId);
      edge.style("display", "element");
    }
  }

  for (const edgeId of newState.hiddenEdges) {
    if (!oldState.hiddenEdges.has(edgeId)) {
      const edge = cy.getElementById(edgeId);
      edge.style("display", "none");
    }
  }
}
