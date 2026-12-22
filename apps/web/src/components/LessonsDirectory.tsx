"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ExerciseType } from "@learnloop/schema";
import { EXERCISE_TYPE_LABELS } from "@/lib/lessonMeta";
import { EMPTY_PROGRESS, loadProgress, type WebProgress } from "@/lib/progress";

export interface DirectoryLessonItem {
  id: string;
  title: string;
  courseSlug: string;
  courseTitle: string;
  unitTitle: string;
  conceptTitle: string;
  exerciseCount: number;
  exerciseTypes: ExerciseType[];
}

interface LessonsDirectoryProps {
  lessons: DirectoryLessonItem[];
}

export function LessonsDirectory({ lessons }: LessonsDirectoryProps) {
  const [progress, setProgress] = useState<WebProgress>(EMPTY_PROGRESS);

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const grouped = new Map<string, { courseTitle: string; items: DirectoryLessonItem[] }>();
  for (const lesson of lessons) {
    const existing = grouped.get(lesson.courseSlug);
    if (existing) {
      existing.items.push(lesson);
    } else {
      grouped.set(lesson.courseSlug, { courseTitle: lesson.courseTitle, items: [lesson] });
    }
  }

  return (
    <div className="space-y-6">
      {Array.from(grouped.entries()).map(([courseSlug, group]) => (
        <section
          key={courseSlug}
          className="rounded-card border border-line bg-surface p-6 shadow-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-2xl font-semibold text-ink">{group.courseTitle}</h2>
            <Link
              href={`/library/${courseSlug}/`}
              className="text-sm font-medium text-mineral hover:underline"
            >
              View course map
            </Link>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {group.items.map((lesson) => {
              const record = progress.completedLessons[lesson.id];
              return (
                <Link
                  key={lesson.id}
                  href={`/lessons/${lesson.id}/`}
                  className="flex flex-col justify-between rounded-xl border border-line bg-canvas/60 p-4 transition-colors hover:border-accent/60"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[11px] text-ink-muted">
                        {lesson.unitTitle}
                      </span>
                      {record && (
                        <span className="rounded-full bg-ok-soft px-2 py-0.5 font-mono text-[10px] font-medium text-ok">
                          {Math.round(record.bestScore * 100)}%
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-serif text-lg font-semibold text-ink">
                      {lesson.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-ink-muted">{lesson.conceptTitle}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] text-ink-muted">
                      {lesson.exerciseCount} exercises
                    </span>
                    <span className="text-ink-muted" aria-hidden="true">
                      ·
                    </span>
                    {lesson.exerciseTypes.slice(0, 3).map((type) => (
                      <span
                        key={type}
                        className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[10px] text-ink-muted"
                      >
                        {EXERCISE_TYPE_LABELS[type]}
                      </span>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
