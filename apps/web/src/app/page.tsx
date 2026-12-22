import Link from "next/link";
import { CobbMark } from "@/components/CobbMark";
import { CourseCatalog, type CatalogCourseCardData } from "@/components/CourseCatalog";
import { getAllCourseSummaries } from "@/lib/seed";

export default async function HomePage() {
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
    <div className="space-y-10">
      <section className="rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-mineral/30 bg-mineral-soft px-3 py-1 font-mono text-[11px] font-medium text-mineral">
              Static demo mode · No model calls
            </span>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Foundations before the test.
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Browse open-licensed seeded courses and work through calm, structured lessons right in
              your browser. Every lesson follows the same order: intro, why it matters, example,
              guided practice, check, feedback, and application.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/lessons/"
                className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
              >
                Browse all lessons
              </Link>
              <Link
                href="/add-course/"
                className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-mineral"
              >
                Add your own course
              </Link>
              <Link
                href="/settings/"
                className="rounded-lg border border-line bg-surface-muted px-4 py-2 text-sm font-medium text-ink hover:border-ink/30"
              >
                Local settings
              </Link>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-line bg-canvas px-6 py-5 text-center">
            <CobbMark className="h-16 w-16" />
            <div>
              <p className="font-serif text-sm font-semibold text-ink">Cobb</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Learn · Practice · Retain
              </p>
            </div>
          </div>
        </div>
      </section>

      <CourseCatalog courses={courses} heading="Seeded library" showStats />
    </div>
  );
}
