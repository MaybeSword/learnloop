"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CourseSource, ExerciseType } from "@learnloop/schema";
import { EXERCISE_TYPE_LABELS, SOURCE_META } from "@/lib/lessonMeta";
import {
  EMPTY_PROGRESS,
  getCourseCompletionSummary,
  loadProgress,
  type WebProgress,
} from "@/lib/progress";

export interface CatalogCourseCardData {
  slug: string;
  id: string;
  title: string;
  description?: string;
  source: CourseSource;
  unitCount: number;
  conceptCount: number;
  lessonIds: string[];
  totalExercises: number;
  exerciseTypes: ExerciseType[];
}

interface CourseCatalogProps {
  courses: CatalogCourseCardData[];
  heading?: string;
  showStats?: boolean;
}

export function CourseCatalog({
  courses,
  heading = "Course library",
  showStats = true,
}: CourseCatalogProps) {
  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | CourseSource>("all");
  const [progress, setProgress] = useState<WebProgress>(EMPTY_PROGRESS);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const totalLessons = useMemo(
    () => courses.reduce((sum, course) => sum + course.lessonIds.length, 0),
    [courses],
  );
  const completedTotal = useMemo(() => {
    const ids = courses.flatMap((course) => course.lessonIds);
    return getCourseCompletionSummary(progress, ids).completedCount;
  }, [courses, progress]);

  const availableSources = useMemo(() => {
    const set = new Set<CourseSource>();
    for (const course of courses) {
      set.add(course.source);
    }
    return Array.from(set);
  }, [courses]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (sourceFilter !== "all" && course.source !== sourceFilter) return false;
      if (!needle) return true;
      return (
        course.title.toLowerCase().includes(needle) ||
        (course.description ?? "").toLowerCase().includes(needle) ||
        course.exerciseTypes.some((type) =>
          EXERCISE_TYPE_LABELS[type].toLowerCase().includes(needle),
        )
      );
    });
  }, [courses, query, sourceFilter]);

  return (
    <section className="space-y-6">
      {showStats && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-card border border-line bg-surface p-4 shadow-card">
            <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">Courses</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-ink">{courses.length}</p>
            <p className="mt-0.5 text-xs text-ink-muted">Open-licensed seeded packs</p>
          </div>
          <div className="rounded-card border border-line bg-surface p-4 shadow-card">
            <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">Lessons</p>
            <p className="mt-1 font-serif text-2xl font-semibold text-ink">{totalLessons}</p>
            <p className="mt-0.5 text-xs text-ink-muted">All teach before testing</p>
          </div>
          <div className="rounded-card border border-line bg-surface p-4 shadow-card">
            <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
              Completed locally
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-mineral">
              {completedTotal} / {totalLessons}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">Saved in browser storage</p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-ink">{heading}</h2>
          <p className="text-sm text-ink-muted">
            Browse static courses loaded directly through{" "}
            <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs text-ink">
              SeededContentProvider
            </code>
            .
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="library-search">
            Search courses
          </label>
          <input
            id="library-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter courses or exercise types..."
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 sm:w-64"
          />

          {availableSources.length > 1 && (
            <select
              aria-label="Filter by source"
              value={sourceFilter}
              onChange={(event) => setSourceFilter(event.target.value as "all" | CourseSource)}
              className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            >
              <option value="all">All sources</option>
              {availableSources.map((source) => (
                <option key={source} value={source}>
                  {SOURCE_META[source].label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-card border border-dashed border-line bg-surface p-8 text-center">
          <p className="font-medium text-ink">No matching courses.</p>
          <p className="mt-1 text-sm text-ink-muted">
            Try clearing your search filter to see all seeded courses.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSourceFilter("all");
            }}
            className="mt-4 rounded-lg border border-line bg-surface-muted px-3 py-1.5 text-sm font-medium text-ink hover:border-accent"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => {
            const summary = getCourseCompletionSummary(progress, course.lessonIds);
            const firstLessonId = course.lessonIds[0];
            return (
              <article
                key={course.slug}
                className="flex flex-col rounded-card border border-line bg-surface p-5 shadow-card transition-colors hover:border-accent/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-mineral-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-mineral">
                    {SOURCE_META[course.source].label}
                  </span>
                  <span className="font-mono text-xs text-ink-muted">
                    {course.lessonIds.length} lesson{course.lessonIds.length === 1 ? "" : "s"}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-xl font-semibold text-ink">{course.title}</h3>
                {course.description && (
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">
                    {course.description}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {course.exerciseTypes.slice(0, 4).map((type) => (
                    <span
                      key={type}
                      className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[10px] text-ink-muted"
                    >
                      {EXERCISE_TYPE_LABELS[type]}
                    </span>
                  ))}
                  {course.exerciseTypes.length > 4 && (
                    <span className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                      +{course.exerciseTypes.length - 4} more
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-ink-muted">
                    <span>Local progress</span>
                    <span className="font-mono">
                      {summary.completedCount}/{summary.totalCount} ({summary.percent}%)
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className="h-full rounded-full bg-mineral transition-all"
                      style={{ width: `${summary.percent}%` }}
                    />
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2">
                  <Link
                    href={`/library/${course.slug}/`}
                    className="flex-1 rounded-lg border border-line bg-surface-muted px-3 py-2 text-center text-sm font-medium text-ink transition-colors hover:border-ink/40"
                  >
                    Course map
                  </Link>
                  {firstLessonId && (
                    <Link
                      href={`/lessons/${firstLessonId}/`}
                      className="flex-1 rounded-lg bg-accent px-3 py-2 text-center text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
                    >
                      {summary.completedCount > 0 ? "Continue" : "Start"}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
