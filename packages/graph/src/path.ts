import type { KnowledgeGraph } from "./types.js";

/**
 * Shortest path (by edge count, undirected) between two node ids, following
 * both prerequisite and shared-concept edges in either direction. Returns
 * null if the nodes aren't connected.
 */
export function findPath(graph: KnowledgeGraph, fromId: string, toId: string): string[] | null {
  if (fromId === toId) {
    return graph.nodes.some((node) => node.id === fromId) ? [fromId] : null;
  }

  const adjacency = new Map<string, Set<string>>();
  const addLink = (a: string, b: string) => {
    if (!adjacency.has(a)) adjacency.set(a, new Set());
    adjacency.get(a)?.add(b);
  };
  for (const edge of graph.edges) {
    addLink(edge.from, edge.to);
    addLink(edge.to, edge.from);
  }

  const visited = new Set<string>([fromId]);
  const previous = new Map<string, string>();
  const queue: string[] = [fromId];

  while (queue.length > 0) {
    const current = queue.shift() as string;
    if (current === toId) {
      const path: string[] = [current];
      let node = current;
      while (previous.has(node)) {
        node = previous.get(node) as string;
        path.unshift(node);
      }
      return path;
    }
    for (const neighbor of adjacency.get(current) ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        previous.set(neighbor, current);
        queue.push(neighbor);
      }
    }
  }

  return null;
}
