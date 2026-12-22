"use client";

import { useMemo, useState } from "react";
import type { GraphViewModel } from "@learnloop/graph";

export interface GraphScreenProps {
  viewModel: GraphViewModel;
}

/**
 * Renders the cross-course knowledge graph as a plain node/edge list (no
 * canvas or layout library): one row per concept node, grouped by course,
 * with shared concepts flagged and a path finder between any two nodes.
 */
export function GraphScreen({ viewModel }: GraphScreenProps) {
  const [fromId, setFromId] = useState(viewModel.nodes[0]?.id ?? "");
  const [toId, setToId] = useState(viewModel.nodes[1]?.id ?? viewModel.nodes[0]?.id ?? "");

  const nodesByCourse = useMemo(() => {
    const groups = new Map<string, typeof viewModel.nodes>();
    for (const node of viewModel.nodes) {
      const list = groups.get(node.courseId) ?? [];
      list.push(node);
      groups.set(node.courseId, list);
    }
    return groups;
  }, [viewModel.nodes]);

  const path = useMemo(() => {
    if (!fromId || !toId) return null;
    const adjacency = new Map<string, Set<string>>();
    const link = (a: string, b: string) => {
      if (!adjacency.has(a)) adjacency.set(a, new Set());
      adjacency.get(a)?.add(b);
    };
    for (const edge of viewModel.edges) {
      link(edge.from, edge.to);
      link(edge.to, edge.from);
    }
    if (fromId === toId) return [fromId];
    const visited = new Set([fromId]);
    const previous = new Map<string, string>();
    const queue = [fromId];
    while (queue.length > 0) {
      const current = queue.shift() as string;
      if (current === toId) break;
      for (const neighbor of adjacency.get(current) ?? []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          previous.set(neighbor, current);
          queue.push(neighbor);
        }
      }
    }
    if (!visited.has(toId)) return null;
    const result = [toId];
    let node = toId;
    while (previous.has(node)) {
      node = previous.get(node) as string;
      result.unshift(node);
    }
    return result;
  }, [viewModel.edges, fromId, toId]);

  const labelFor = (id: string) => viewModel.nodes.find((n) => n.id === id)?.label ?? id;

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-medium text-ink">Cross-course knowledge graph</span>
          <span className="font-mono text-xs text-ink-muted">
            {viewModel.courseCount} courses · {viewModel.nodes.length} concepts ·{" "}
            {viewModel.sharedConceptCount} shared
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {[...nodesByCourse.entries()].map(([courseId, nodes]) => (
          <section key={courseId} className="rounded-card border border-line bg-surface p-5 shadow-card">
            <h2 className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">{courseId}</h2>
            <ul className="mt-2 space-y-1">
              {nodes.map((node) => (
                <li key={node.id} className="flex items-center gap-2 text-sm text-ink">
                  <span>{node.label}</span>
                  {node.shared && (
                    <span className="rounded-full bg-mineral/10 px-2 py-0.5 text-[10px] text-mineral">
                      shared
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {viewModel.nodes.length > 0 && (
        <div className="rounded-card border border-line bg-surface p-5 shadow-card">
          <h2 className="font-medium text-ink">Find a path</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
            <select value={fromId} onChange={(e) => setFromId(e.target.value)}>
              {viewModel.nodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.courseId}: {node.label}
                </option>
              ))}
            </select>
            <span className="text-ink-muted">to</span>
            <select value={toId} onChange={(e) => setToId(e.target.value)}>
              {viewModel.nodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.courseId}: {node.label}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-3 text-sm text-ink-muted">
            {path ? path.map(labelFor).join(" → ") : "No path between these concepts."}
          </p>
        </div>
      )}
    </div>
  );
}
