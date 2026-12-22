import type { KnowledgeGraph } from "./types.js";
import { findPath } from "./path.js";

export interface GraphNodeViewModel {
  id: string;
  label: string;
  courseId: string;
  shared: boolean;
}

export interface GraphEdgeViewModel {
  from: string;
  to: string;
  type: "prerequisite" | "shared-concept";
}

export interface GraphViewModel {
  nodes: GraphNodeViewModel[];
  edges: GraphEdgeViewModel[];
  sharedConceptCount: number;
  courseCount: number;
}

/**
 * Flattens a KnowledgeGraph into the plain, pre-computed shape a screen
 * component renders directly, with no graph traversal in the view layer.
 */
export function toGraphViewModel(graph: KnowledgeGraph): GraphViewModel {
  const sharedNodeIds = new Set(
    graph.edges.filter((edge) => edge.type === "shared-concept").flatMap((edge) => [edge.from, edge.to]),
  );

  const nodes: GraphNodeViewModel[] = graph.nodes.map((node) => ({
    id: node.id,
    label: node.title,
    courseId: node.courseId,
    shared: sharedNodeIds.has(node.id),
  }));

  const edges: GraphEdgeViewModel[] = graph.edges.map((edge) => ({
    from: edge.from,
    to: edge.to,
    type: edge.type,
  }));

  return {
    nodes,
    edges,
    sharedConceptCount: new Set(graph.nodes.filter((node) => sharedNodeIds.has(node.id)).map((n) => n.conceptId))
      .size,
    courseCount: new Set(graph.nodes.map((node) => node.courseId)).size,
  };
}

/**
 * Node ids along the shortest path between two nodes, for highlighting a
 * path in the screen's view-model.
 */
export function pathViewModel(graph: KnowledgeGraph, fromId: string, toId: string): string[] | null {
  return findPath(graph, fromId, toId);
}
