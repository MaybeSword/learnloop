"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { loadImported, type ImportedCourse } from "@/lib/importCourse";

export default function MyCoursesPage() {
  const [courses, setCourses] = useState<ImportedCourse[]>([]);
  useEffect(() => {
    setCourses(loadImported());
  }, []);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">My courses</h1>
          <p className="text-sm text-ink-muted sm:text-base">Courses you added yourself. Saved in this browser only.</p>
        </div>
        <Link href="/add-course/" className="rounded-md bg-mineral px-4 py-2 text-sm font-medium text-white hover:opacity-90">
          Add a course
        </Link>
      </header>

      {courses.length === 0 ? (
        <p className="rounded-card border border-dashed border-line p-6 text-sm text-ink-muted">
          You have not added a course yet. Use "Add a course" to paste one from your chatbot.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {courses.map((item) => (
            <li key={item.course.id} className="rounded-card border border-line bg-surface p-5 shadow-card">
              <Link className="font-serif text-xl font-semibold text-ink hover:underline" href={`/my-courses/view/?id=${encodeURIComponent(item.course.id)}`}>
                {item.course.title}
              </Link>
              {item.course.description && <p className="mt-2 text-sm text-ink-muted">{item.course.description}</p>}
              <p className="mt-3 font-mono text-xs text-ink-muted">
                {item.course.units.length} units · {item.lessons.length} lessons
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
