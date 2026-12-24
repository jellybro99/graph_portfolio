import { describe, it, expect } from "vitest";
import { createLinks, createTagNodes } from "@/build/processGraphData";
import type { RawProject } from "@/assets/types";

function project(id: number, tags: string[]): RawProject {
  return {
    id,
    tags,
    title: `Project ${id}`,
    link: "",
    github: "",
    description: "",
    images: [],
  };
}

describe("createTagNodes", () => {
  it("makes one node per distinct tag, with ids that follow the projects'", () => {
    const nodes = createTagNodes([
      project(0, ["react", "css"]),
      project(1, ["css", "go"]),
    ]);

    expect(nodes.map(({ id, name }) => [id, name])).toEqual([
      [2, "react"],
      [3, "css"],
      [4, "go"],
    ]);
    expect(nodes.every((node) => node.kind === "tag")).toBe(true);
  });

  it("makes no nodes for an empty project list", () => {
    expect(createTagNodes([])).toEqual([]);
  });
});

describe("createLinks", () => {
  it("links each project to its tags, never to another project", () => {
    const projects = [project(0, ["react", "css"]), project(1, ["css"])];

    expect(createLinks(projects, createTagNodes(projects))).toEqual([
      { source: 0, target: 2 },
      { source: 0, target: 3 },
      { source: 1, target: 3 },
    ]);
  });

  it("links once when a project lists the same tag twice", () => {
    const projects = [project(0, ["css", "css"])];

    expect(createLinks(projects, createTagNodes(projects))).toHaveLength(1);
  });
});
