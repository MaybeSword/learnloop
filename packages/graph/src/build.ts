import type { CourseInput, GraphEdge, GraphNode, KnowledgeGraph } from "./types.js";

function nodeId(courseId: string, conceptId: string): string {
  return `${courseId}:${conceptId}`;
}

function edgeKey(edge: GraphEdge): string {
  return `${edge.type}:${edge.from}->${edge.to}`;
}

function addEdge(edges: Map<string, GraphEdge>, from: string, to: string, type: GraphEdge["type"]) {
  if (from === to) return;
  const edge: GraphEdge = { from, to, type };
  edges.set(edgeKey(edge), edge);
}

/**
 * Builds the cross-course knowledge graph: one node per (course, concept)
 * pair, prerequisite edges from each lesson's conceptIds order, and
 * shared-concept edges between every pair of courses that teach the same
 * concept id.
 */
export function buildGraph(courses: CourseInput[]): KnowledgeGraph {
  const nodes = new Map<string, GraphNode>();
  const edges = new Map<string, GraphEdge>();
  const nodeIdsByConcept = new Map<string, string[]>();

  for (const course of courses) {
    for (const unit of course.units) {
      for (const concept of unit.concepts) {
        const id = nodeId(course.id, concept.id);
        if (!nodes.has(id)) {
          nodes.set(id, { id, conceptId: concept.id, courseId: course.id, title: concept.title });
          const ids = nodeIdsByConcept.get(concept.id) ?? [];
          ids.push(id);
          nodeIdsByConcept.set(concept.id, ids);
        }
      }

      for (const lesson of unit.lessons) {
        for (let i = 0; i < lesson.conceptIds.length - 1; i++) {
          const fromConceptId = lesson.conceptIds[i];
          const toConceptId = lesson.conceptIds[i + 1];
          if (fromConceptId !== undefined && toConceptId !== undefined) {
            addEdge(
              edges,
              nodeId(course.id, fromConceptId),
              nodeId(course.id, toConceptId),
              "prerequisite",
            );
          }
        }
      }
    }
  }

  for (const nodeIds of nodeIdsByConcept.values()) {
    if (nodeIds.length < 2) continue;
    for (let i = 0; i < nodeIds.length; i++) {
      for (let j = i + 1; j < nodeIds.length; j++) {
        addEdge(edges, nodeIds[i] as string, nodeIds[j] as string, "shared-concept");
      }
    }
  }

  return { nodes: [...nodes.values()], edges: [...edges.values()] };
}

/**
 * Concepts taught by more than one course, each with the course ids that
 * teach it.
 */
export function findSharedConcepts(
  courses: CourseInput[],
): { conceptId: string; title: string; courseIds: string[] }[] {
  const graph = buildGraph(courses);
  const byConceptId = new Map<string, { title: string; courseIds: Set<string> }>();

  for (const node of graph.nodes) {
    const entry = byConceptId.get(node.conceptId) ?? { title: node.title, courseIds: new Set() };
    entry.courseIds.add(node.courseId);
    byConceptId.set(node.conceptId, entry);
  }

  return [...byConceptId.entries()]
    .filter(([, entry]) => entry.courseIds.size > 1)
    .map(([conceptId, entry]) => ({
      conceptId,
      title: entry.title,
      courseIds: [...entry.courseIds],
    }));
}
