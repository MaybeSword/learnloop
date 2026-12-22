"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadImported, type ImportedCourse } from "@/lib/importCourse";

export default function ImportedCoursePage() {
  const [item, setItem] = useState<ImportedCourse | null | undefined>(undefined);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    const found = loadImported().find((c) => c.course.id === id) ?? null;
    setItem(found);
  }, []);

  if (item === undefined) return <p className="text-sm text-ink-muted">Loading…</p>;
  if (item === null) {
    return (
      <div className="space-y-4">
        <p className="text-ink">That course was not found in this browser.</p>
        <Link className="text-mineral underline" href="/my-courses/">Back to My courses</Link>
      </div>
    );
  }

  const lessonById = new Map(item.lessons.map((lesson) => [lesson.id, lesson]));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
        <Link href="/my-courses/" className="hover:text-ink hover:underline">My courses</Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink">{item.course.title}</span>
      </div>
      <header className="space-y-2">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">{item.course.title}</h1>
        {item.course.description && <p className="max-w-2xl text-sm text-ink-muted sm:text-base">{item.course.description}</p>}
      </header>
      {item.course.units.map((unit) => (
        <section key={unit.id} className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-ink">{unit.title}</h2>
          <ol className="space-y-2">
            {unit.lessons.map((ref) => {
              const lesson = lessonById.get(ref.id);
              return (
                <li key={ref.id}>
                  {lesson ? (
                    <Link
                      className="block rounded-card border border-line bg-surface p-4 hover:border-mineral"
                      href={`/my-courses/lesson/?course=${encodeURIComponent(item.course.id)}&lesson=${encodeURIComponent(ref.id)}`}
                    >
                      {lesson.title}
                    </Link>
                  ) : (
                    <span className="text-ink-muted">{ref.title} (missing lesson)</span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
