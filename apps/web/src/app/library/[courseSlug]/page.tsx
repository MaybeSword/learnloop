import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CourseRoadmap } from "@/components/CourseRoadmap";
import { EXERCISE_TYPE_LABELS, SOURCE_META } from "@/lib/lessonMeta";
import { getAllCourseSummaries, getCourseSummaryBySlug } from "@/lib/seed";

interface CourseDetailPageProps {
  params: { courseSlug: string };
}

export async function generateStaticParams(): Promise<Array<{ courseSlug: string }>> {
  const summaries = await getAllCourseSummaries();
  return summaries.map((summary) => ({ courseSlug: summary.slug }));
}

export async function generateMetadata({ params }: CourseDetailPageProps): Promise<Metadata> {
  const summary = await getCourseSummaryBySlug(params.courseSlug);
  return {
    title: summary ? `${summary.course.title} — Plinth` : "Course — Plinth",
  };
}

export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const summary = await getCourseSummaryBySlug(params.courseSlug);
  if (!summary) {
    notFound();
  }

  const { course } = summary;
  const firstLessonId = summary.lessonIds[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
        <Link href="/library/" className="hover:text-ink hover:underline">
          Library
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink">{course.title}</span>
      </div>

      <header className="rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-mineral-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-mineral">
            {SOURCE_META[course.source].label}
          </span>
          <span className="font-mono text-xs text-ink-muted">
            {summary.unitCount} unit{summary.unitCount === 1 ? "" : "s"} ·{" "}
            {summary.conceptCount} concept{summary.conceptCount === 1 ? "" : "s"} ·{" "}
            {summary.totalExercises} exercises
          </span>
        </div>

        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {course.title}
        </h1>
        {course.description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            {course.description}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {summary.exerciseTypes.map((type) => (
            <span
              key={type}
              className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-ink-muted"
            >
              {EXERCISE_TYPE_LABELS[type]}
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {firstLessonId && (
            <Link
              href={`/lessons/${firstLessonId}/`}
              className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90"
            >
              Start first lesson
            </Link>
          )}
          <Link
            href="/library/"
            className="rounded-lg border border-line bg-surface-muted px-4 py-2.5 text-sm font-medium text-ink hover:border-ink/30"
          >
            Back to library
          </Link>
        </div>
      </header>

      <CourseRoadmap course={course} lessonIds={summary.lessonIds} />
    </div>
  );
}
