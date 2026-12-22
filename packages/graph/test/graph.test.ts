import { describe, expect, it } from "vitest";
import { buildGraph, findSharedConcepts } from "../src/build.js";
import { findPath } from "../src/path.js";
import { toGraphViewModel } from "../src/viewModel.js";
import type { CourseInput } from "../src/types.js";

function course(id: string, units: CourseInput["units"]): CourseInput {
  return { id, units };
}

const algebra = course("algebra", [
  {
    id: "unit-1",
    title: "Equations",
    concepts: [
      { id: "variables", title: "Variables" },
      { id: "equations", title: "Equations" },
      { id: "inequalities", title: "Inequalities" },
    ],
    lessons: [
      { id: "lesson-1", title: "Intro", conceptIds: ["variables", "equations"] },
      { id: "lesson-2", title: "Inequalities", conceptIds: ["equations", "inequalities"] },
    ],
  },
]);

const physics = course("physics", [
  {
    id: "unit-1",
    title: "Kinematics",
    concepts: [
      { id: "variables", title: "Variables" },
      { id: "velocity", title: "Velocity" },
    ],
    lessons: [{ id: "lesson-1", title: "Motion", conceptIds: ["variables", "velocity"] }],
  },
]);

describe("buildGraph", () => {
  it("creates one node per course/concept pair", () => {
    const graph = buildGraph([algebra, physics]);
    expect(graph.nodes).toHaveLength(5);
    expect(graph.nodes.find((n) => n.id === "algebra:variables")).toBeDefined();
    expect(graph.nodes.find((n) => n.id === "physics:variables")).toBeDefined();
  });

  it("adds prerequisite edges from each lesson's conceptIds order", () => {
    const graph = buildGraph([algebra]);
    expect(graph.edges).toContainEqual({
      from: "algebra:variables",
      to: "algebra:equations",
      type: "prerequisite",
    });
    expect(graph.edges).toContainEqual({
      from: "algebra:equations",
      to: "algebra:inequalities",
      type: "prerequisite",
    });
  });

  it("does not duplicate a prerequisite edge seen in two lessons", () => {
    const repeated = course("repeated", [
      {
        id: "unit-1",
        title: "Repeats",
        concepts: [
          { id: "a", title: "A" },
          { id: "b", title: "B" },
        ],
        lessons: [
          { id: "lesson-1", title: "One", conceptIds: ["a", "b"] },
          { id: "lesson-2", title: "Two", conceptIds: ["a", "b"] },
        ],
      },
    ]);
    const graph = buildGraph([repeated]);
    const matches = graph.edges.filter(
      (edge) => edge.from === "repeated:a" && edge.to === "repeated:b",
    );
    expect(matches).toHaveLength(1);
  });

  it("adds a shared-concept edge between courses teaching the same concept id", () => {
    const graph = buildGraph([algebra, physics]);
    expect(graph.edges).toContainEqual({
      from: "algebra:variables",
      to: "physics:variables",
      type: "shared-concept",
    });
  });

  it("adds no shared-concept edge for a concept taught by only one course", () => {
    const graph = buildGraph([algebra, physics]);
    const sharedEdges = graph.edges.filter((edge) => edge.type === "shared-concept");
    expect(sharedEdges.every((edge) => edge.from.endsWith(":variables") || edge.to.endsWith(":variables"))).toBe(
      true,
    );
  });
});

describe("findSharedConcepts", () => {
  it("reports concepts taught by more than one course", () => {
    const shared = findSharedConcepts([algebra, physics]);
    expect(shared).toHaveLength(1);
    expect(shared[0]?.conceptId).toBe("variables");
    expect(shared[0]?.courseIds.sort()).toEqual(["algebra", "physics"]);
  });

  it("returns nothing when courses share no concepts", () => {
    const disjoint = course("disjoint", [
      {
        id: "unit-1",
        title: "Unrelated",
        concepts: [{ id: "unrelated", title: "Unrelated" }],
        lessons: [{ id: "lesson-1", title: "Lesson", conceptIds: ["unrelated"] }],
      },
    ]);
    expect(findSharedConcepts([algebra, disjoint])).toHaveLength(0);
  });
});

describe("findPath", () => {
  it("finds a path across a prerequisite chain within one course", () => {
    const graph = buildGraph([algebra]);
    const path = findPath(graph, "algebra:variables", "algebra:inequalities");
    expect(path).toEqual(["algebra:variables", "algebra:equations", "algebra:inequalities"]);
  });

  it("finds a path across courses via a shared-concept edge", () => {
    const graph = buildGraph([algebra, physics]);
    const path = findPath(graph, "algebra:equations", "physics:velocity");
    expect(path).toEqual([
      "algebra:equations",
      "algebra:variables",
      "physics:variables",
      "physics:velocity",
    ]);
  });

  it("returns a single-node path when from equals to", () => {
    const graph = buildGraph([algebra]);
    expect(findPath(graph, "algebra:variables", "algebra:variables")).toEqual(["algebra:variables"]);
  });

  it("returns null when no path exists", () => {
    const disjoint = course("disjoint", [
      {
        id: "unit-1",
        title: "Unrelated",
        concepts: [{ id: "unrelated", title: "Unrelated" }],
        lessons: [{ id: "lesson-1", title: "Lesson", conceptIds: ["unrelated"] }],
      },
    ]);
    const graph = buildGraph([algebra, disjoint]);
    expect(findPath(graph, "algebra:variables", "disjoint:unrelated")).toBeNull();
  });

  it("returns null for an id that isn't in the graph", () => {
    const graph = buildGraph([algebra]);
    expect(findPath(graph, "algebra:variables", "nowhere")).toBeNull();
  });
});

describe("toGraphViewModel", () => {
  it("flags shared nodes and counts shared concepts and courses", () => {
    const graph = buildGraph([algebra, physics]);
    const vm = toGraphViewModel(graph);
    expect(vm.courseCount).toBe(2);
    expect(vm.sharedConceptCount).toBe(1);
    const variableNodes = vm.nodes.filter((n) => n.label === "Variables");
    expect(variableNodes.every((n) => n.shared)).toBe(true);
    const equationsNode = vm.nodes.find((n) => n.label === "Equations");
    expect(equationsNode?.shared).toBe(false);
  });
});
