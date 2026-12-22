import type { Course } from "@learnloop/schema";

/**
 * A node is one concept as taught in one course. The same concept id taught
 * in two courses becomes two nodes connected by a "shared-concept" edge,
 * which is what makes this a *cross-course* graph instead of one course
 * tree with duplicates merged away.
 */
export interface GraphNode {
  id: string;
  conceptId: string;
  courseId: string;
  title: string;
}

export type GraphEdgeType = "prerequisite" | "shared-concept";

/**
 * `prerequisite` edges come from a lesson's own conceptIds order within a
 * course (concept at index i is a prerequisite of the concept at index
 * i + 1). `shared-concept` edges connect every pair of course-specific
 * nodes that teach the same concept id, linking courses together.
 */
export interface GraphEdge {
  from: string;
  to: string;
  type: GraphEdgeType;
}

export interface KnowledgeGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export type CourseInput = Pick<Course, "id" | "units">;
