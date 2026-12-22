import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/LessonPlayer";
import { getAllLessonEntries, getLessonEntryById } from "@/lib/seed";

interface LessonPageProps {
  params: { lessonId: string };
}

export async function generateStaticParams(): Promise<Array<{ lessonId: string }>> {
  const entries = await getAllLessonEntries();
  return entries.map((entry) => ({ lessonId: entry.lesson.id }));
}

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {
  const entry = await getLessonEntryById(params.lessonId);
  return {
    title: entry ? `${entry.lesson.title} — Plinth` : "Lesson — Plinth",
  };
}

export default async function LessonPage({ params }: LessonPageProps) {
  const entry = await getLessonEntryById(params.lessonId);
  if (!entry) {
    notFound();
  }

  return (
    <LessonPlayer
      key={entry.lesson.id}
      lesson={entry.lesson}
      courseSlug={entry.courseSlug}
      courseId={entry.courseId}
      courseTitle={entry.courseTitle}
      courseSource={entry.courseSource}
      unitTitle={entry.unitTitle}
      conceptTitle={entry.conceptTitle}
      {...(entry.conceptSummary !== undefined ? { conceptSummary: entry.conceptSummary } : {})}
      {...(entry.prevLessonId !== undefined ? { prevLessonId: entry.prevLessonId } : {})}
      {...(entry.nextLessonId !== undefined ? { nextLessonId: entry.nextLessonId } : {})}
    />
  );
}
