import type { Node, Link, GraphData, RawProject } from "@/assets/types";
import { getNumGitHubCommitsFromURL } from "@/utils/getNumGitHubCommits";

export async function processGraphData(
  projects: RawProject[],
): Promise<GraphData> {
  const nodes = createProjectNodes(projects);
  const tagNodes = createTagNodes(projects);
  const links = createLinks(projects, tagNodes);

  const commits = await Promise.all(
    projects.map((project) => getNumGitHubCommitsFromURL(project.github)),
  );

  sizeNodes(commits, nodes);

  return { nodes: [...nodes, ...tagNodes], links };
}

function createProjectNodes(projects: RawProject[]): Node[] {
  return projects.map((project) => ({
    id: project.id,
    name: project.title,
    val: 1,
    kind: "project",
  }));
}

// Projects and tags share one id space, so either can be the hovered node; tag
// ids start after the last project's.
export function createTagNodes(projects: RawProject[]): Node[] {
  const firstId = Math.max(-1, ...projects.map((project) => project.id)) + 1;
  const names = new Set(projects.flatMap((project) => project.tags));

  return [...names].map((name, index) => ({
    id: firstId + index,
    name,
    val: 0.4,
    kind: "tag",
  }));
}

export function createLinks(projects: RawProject[], tagNodes: Node[]): Link[] {
  const tagIds = new Map(tagNodes.map((node) => [node.name, node.id]));

  return projects.flatMap((project) =>
    [...new Set(project.tags)].map((tag) => ({
      source: project.id,
      target: tagIds.get(tag)!,
    })),
  );
}

function sizeNodes(rawSizes: number[], nodes: Node[]): void {
  const maxNodeSize = 5;
  const maxCommits = Math.max(1, ...rawSizes);
  const scalar = maxNodeSize / maxCommits;

  nodes.forEach((node, index) => {
    node.val = Math.max(rawSizes[index] * scalar, 1);
  });
}
