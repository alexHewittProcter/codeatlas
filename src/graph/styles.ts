import cytoscape from "cytoscape";

const ORG_COLORS: Record<string, string> = {
  alexHewittProcter: "#63b3ed",
  ShellTechnology: "#68d391",
  "amp-dating": "#f6e05e",
  HotSpotEvents: "#fc8181",
};

export function getOrgColor(org: string): string {
  return ORG_COLORS[org] ?? "#b794f4";
}

// Depth-based colors for directory nesting in repo view
const DEPTH_COLORS = [
  "#63b3ed", "#b794f4", "#f6e05e", "#fc8181",
  "#68d391", "#ed8936", "#e53e3e", "#38b2ac",
];

export function getDepthColor(depth: number): string {
  return DEPTH_COLORS[depth % DEPTH_COLORS.length];
}

export const overviewStylesheet: cytoscape.StylesheetStyle[] = [
  {
    selector: "node",
    style: {
      label: "data(label)",
      "text-valign": "center",
      "text-halign": "center",
      color: "#E2E8F0",
      "font-size": "10px",
      "font-family": "'SF Mono', 'Fira Code', monospace",
      "text-wrap": "wrap",
      "text-max-width": "80px",
      width: "data(size)",
      height: "data(size)",
      "background-color": "data(color)",
      "background-opacity": 0.15,
      "border-width": 1.5,
      "border-color": "data(color)",
      "border-opacity": 0.8,
      "text-outline-color": "#1A202C",
      "text-outline-width": 2,
    },
  },
  {
    selector: "node:active",
    style: {
      "overlay-opacity": 0.1,
    },
  },
  {
    selector: "node.hover",
    style: {
      "border-width": 2.5,
      "border-opacity": 1,
      "background-opacity": 0.25,
    },
  },
];

export const repoStylesheet: cytoscape.StylesheetStyle[] = [
  // Directory nodes
  {
    selector: "node[type='dir']",
    style: {
      label: "data(label)",
      "text-valign": "center",
      "text-halign": "center",
      color: "#E2E8F0",
      "font-size": "9px",
      "font-family": "'SF Mono', 'Fira Code', monospace",
      "text-wrap": "wrap",
      "text-max-width": "60px",
      width: "data(size)",
      height: "data(size)",
      "background-color": "data(color)",
      "background-opacity": 0.12,
      "border-width": 1.5,
      "border-color": "data(color)",
      "border-opacity": 0.6,
      "text-outline-color": "#1A202C",
      "text-outline-width": 2,
    },
  },
  // File nodes
  {
    selector: "node[type='file']",
    style: {
      label: "data(label)",
      "text-valign": "bottom",
      "text-halign": "center",
      color: "#A0AEC0",
      "font-size": "7px",
      "font-family": "'SF Mono', 'Fira Code', monospace",
      width: 10,
      height: 10,
      "background-color": "#68d391",
      "background-opacity": 0.3,
      "border-width": 1,
      "border-color": "#68d391",
      "border-opacity": 0.6,
      "text-outline-color": "#1A202C",
      "text-outline-width": 1,
      "text-margin-y": 4,
    },
  },
  // Structure edges (parent/child)
  {
    selector: "edge[type='structure']",
    style: {
      width: 1,
      "line-color": "#4A5568",
      "line-opacity": 0.4,
      "curve-style": "bezier",
      "target-arrow-shape": "none",
    },
  },
  // Import edges
  {
    selector: "edge[type='import']",
    style: {
      width: 1.2,
      "line-color": "#F6E05E",
      "line-opacity": 0.7,
      "line-style": "dashed",
      "line-dash-pattern": [6, 3],
      "curve-style": "bezier",
      "target-arrow-shape": "triangle",
      "target-arrow-color": "#F6E05E",
      "arrow-scale": 0.8,
    },
  },
  // Hovered node
  {
    selector: "node.hover",
    style: {
      "border-width": 2.5,
      "border-opacity": 1,
      "background-opacity": 0.25,
    },
  },
  // Connected edges on hover
  {
    selector: "edge.highlighted",
    style: {
      "line-opacity": 1,
      width: 2,
    },
  },
];
