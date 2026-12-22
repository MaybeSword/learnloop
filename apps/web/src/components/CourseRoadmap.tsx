"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Course } from "@learnloop/schema";
import {
  EMPTY_PROGRESS,
  getCourseCompletionSummary,
  loadProgress,
  type WebProgress,
} from "@/lib/progress";

interface CourseRoadmapProps {
  course: Course;
  lessonIds: string[];
}

export function CourseRoadmap({ course, lessonIds }: CourseRoadmapProps) {
  const [progress, setProgress] = useState<WebProgress>(EMPTY_PROGRESS);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const summary = getCourseCompletionSummary(progress, lessonIds);

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-medium text-ink">Local course progress</span>
          <span className="font-mono text-xs text-ink-muted">
            {summary.completedCount} of {summary.totalCount} lessons ({summary.percent}%)
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-mineral transition-all"
            style={{ width: `${summary.percent}%` }}
          />
        </div>
      </div>

      <div className="space-y-4">
        {course.units.map((unit, unitIndex) => {
          const conceptMap = new Map(unit.concepts.map((concept) => [concept.id, concept]));
          return (
            <section
              key={unit.id}
              className="rounded-card border border-line bg-surface p-6 shadow-card"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Unit {unitIndex + 1}
                  </p>
                  <h2 className="mt-0.5 font-serif text-2xl font-semibold text-ink">
                    {unit.title}
                  </h2>
                </div>
                <span className="font-mono text-xs text-ink-muted">
                  {unit.lessons.length} lesson{unit.lessons.length === 1 ? "" : "s"} ·{" "}
                  {unit.concepts.length} concept{unit.concepts.length === 1 ? "" : "s"}
                </span>
              </div>
              {unit.description && (
                <p className="mt-2 max-w-2xl text-sm text-ink-muted">{unit.description}</p>
              )}

              <ol className="mt-5 divide-y divide-line">
                {unit.lessons.map((lessonRef, lessonIndex) => {
                  const record = progress.completedLessons[lessonRef.id];
                  const concepts = lessonRef.conceptIds
                    .map((id) => conceptMap.get(id)?.title ?? id)
                    .join(", ");
                  return (
                    <li
                      key={lessonRef.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-ink-muted">
                            {unitIndex + 1}.{lessonIndex + 1}
                          </span>
                          <span className="font-medium text-ink">{lessonRef.title}</span>
                          {record && (
                            <span className="rounded-full bg-ok-soft px-2 py-0.5 font-mono text-[11px] font-medium text-ok">
                              Done · {Math.round(record.bestScore * 100)}%
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-muted">Concept: {concepts}</p>
                      </div>

                      <Link
                        href={`/lessons/${lessonRef.id}/`}
                        className={`inline-flex shrink-0 items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90 ${
                          record
                            ? "border border-line bg-surface-muted text-ink"
                            : "bg-accent text-accent-ink"
                        }`}
                      >
                        {record ? "Review lesson" : "Open lesson"}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
