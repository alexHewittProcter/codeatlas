import type { RepoInfo } from "../lib/tauri";
import { getOrgColor } from "./styles";
import type cytoscape from "cytoscape";

export function buildOverviewElements(repos: RepoInfo[]): cytoscape.ElementDefinition[] {
  const elements: cytoscape.ElementDefinition[] = [];

  // Compute min/max file counts for sizing
  const fileCounts = repos.map((r) => r.file_count ?? 10);
  const maxCount = Math.max(...fileCounts, 1);

  for (const repo of repos) {
    const count = repo.file_count ?? 10;
    // Size: 20px min, 80px max, logarithmic scale
    const size = 20 + 60 * (Math.log(count + 1) / Math.log(maxCount + 1));

    elements.push({
      group: "nodes",
      data: {
        id: `${repo.org}/${repo.name}`,
        label: repo.name,
        org: repo.org,
        color: getOrgColor(repo.org),
        size: Math.round(size),
        fileCount: count,
        language: repo.language ?? "Unknown",
        stars: repo.stars,
        description: repo.description ?? "",
        updatedAt: repo.updated_at,
      },
    });
  }

  return elements;
}
