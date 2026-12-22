import type { Metadata } from "next";
import Link from "next/link";
import { CourseCatalog, type CatalogCourseCardData } from "@/components/CourseCatalog";
import { getAllCourseSummaries } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Library — Plinth",
};

export default async function LibraryPage() {
  const summaries = await getAllCourseSummaries();
  const courses: CatalogCourseCardData[] = summaries.map((summary) => ({
    slug: summary.slug,
    id: summary.course.id,
    title: summary.course.title,
    ...(summary.course.description !== undefined ? { description: summary.course.description } : {}),
    source: summary.course.source,
    unitCount: summary.unitCount,
    conceptCount: summary.conceptCount,
    lessonIds: summary.lessonIds,
    totalExercises: summary.totalExercises,
    exerciseTypes: summary.exerciseTypes,
  }));

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-mineral">Library</p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Open-licensed seeded courses
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          Every course is validated at build time against{" "}
          <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs text-ink">
            @learnloop/schema
          </code>{" "}
          and loaded via{" "}
          <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-xs text-ink">
            @learnloop/content
          </code>
          . No network calls, accounts, or billing.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/add-course/" className="rounded-md bg-mineral px-4 py-2 text-sm font-medium text-white hover:opacity-90">
            Add a course
          </Link>
          <Link href="/prompt/" className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-mineral">
            Make a course with a chatbot
          </Link>
        </div>
      </header>

      <CourseCatalog courses={courses} heading="All courses" showStats />
    </div>
  );
}
