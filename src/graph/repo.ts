import type { FileNode, ImportEdge } from "../lib/tauri";
import { getDepthColor } from "./styles";
import type cytoscape from "cytoscape";

export function buildRepoElements(
  nodes: FileNode[],
  edges: ImportEdge[],
): cytoscape.ElementDefinition[] {
  const elements: cytoscape.ElementDefinition[] = [];

  // Build a map for quick parent lookup
  const nodeSet = new Set(nodes.map((n) => n.path));

  for (const node of nodes) {
    const depth = node.path.split("/").length - 1;
    const name = node.path.split("/").pop() ?? node.path;

    if (node.is_dir) {
      // Directory node — sized by descendant count
      const size = 20 + 50 * (Math.log(node.descendant_count + 1) / Math.log(1000));
      elements.push({
        group: "nodes",
        data: {
          id: node.path,
          label: `${name}/`,
          type: "dir",
          color: getDepthColor(depth),
          size: Math.round(Math.max(size, 20)),
          descendantCount: node.descendant_count,
          fullPath: node.path,
          depth,
        },
      });
    } else {
      // File node
      elements.push({
        group: "nodes",
        data: {
          id: node.path,
          label: name,
          type: "file",
          language: node.language ?? "Unknown",
          sizeBytes: node.size_bytes,
          fullPath: node.path,
          depth,
        },
      });
    }

    // Parent/child edge
    const parentPath = node.path.includes("/")
      ? node.path.substring(0, node.path.lastIndexOf("/"))
      : null;

    if (parentPath && nodeSet.has(parentPath)) {
      elements.push({
        group: "edges",
        data: {
          id: `edge-struct-${node.path}`,
          source: parentPath,
          target: node.path,
          type: "structure",
        },
      });
    }
  }

  // Import edges
  for (const edge of edges) {
    if (nodeSet.has(edge.source_path) && nodeSet.has(edge.target_path)) {
      elements.push({
        group: "edges",
        data: {
          id: `edge-import-${edge.source_path}-${edge.target_path}`,
          source: edge.source_path,
          target: edge.target_path,
          type: "import",
          importedNames: edge.imported_names,
        },
      });
    }
  }

  return elements;
}
