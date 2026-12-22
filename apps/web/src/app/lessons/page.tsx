import type { Metadata } from "next";
import { LessonsDirectory, type DirectoryLessonItem } from "@/components/LessonsDirectory";
import { getAllLessonEntries } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Lessons — Plinth",
};

export default async function LessonsIndexPage() {
  const entries = await getAllLessonEntries();
  const items: DirectoryLessonItem[] = entries.map((entry) => ({
    id: entry.lesson.id,
    title: entry.lesson.title,
    courseSlug: entry.courseSlug,
    courseTitle: entry.courseTitle,
    unitTitle: entry.unitTitle,
    conceptTitle: entry.conceptTitle,
    exerciseCount: entry.exerciseCount,
    exerciseTypes: entry.exerciseTypes,
  }));

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-mineral">Lessons</p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          All seeded lessons
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          Every lesson enforces Plinth&apos;s teaching order: intro, why it matters, worked example,
          guided practice, knowledge check, takeaway, and application.
        </p>
      </header>

      <LessonsDirectory lessons={items} />
    </div>
  );
}
