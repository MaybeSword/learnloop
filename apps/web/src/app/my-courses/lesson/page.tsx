"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LessonPlayer } from "@/components/LessonPlayer";
import { loadImported, type ImportedCourse } from "@/lib/importCourse";

interface Ready {
  item: ImportedCourse;
  lessonId: string;
}

export default function ImportedLessonPage() {
  const [ready, setReady] = useState<Ready | null | undefined>(undefined);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const course = params.get("course");
    const lessonId = params.get("lesson");
    const item = loadImported().find((c) => c.course.id === course);
    setReady(item && lessonId ? { item, lessonId } : null);
  }, []);

  if (ready === undefined) return <p className="text-sm text-ink-muted">Loading…</p>;
  if (ready === null) {
    return (
      <div className="space-y-4">
        <p className="text-ink">That lesson was not found in this browser.</p>
        <Link className="text-mineral underline" href="/my-courses/">Back to My courses</Link>
      </div>
    );
  }

  const { item, lessonId } = ready;
  const lessonIndex = item.lessons.findIndex((lesson) => lesson.id === lessonId);
  const lesson = item.lessons[lessonIndex];
  if (!lesson) {
    return <p className="text-ink">That lesson is missing from this course.</p>;
  }

  let unitTitle = "";
  let conceptTitle = "";
  let conceptSummary: string | undefined;
  for (const unit of item.course.units) {
    const ref = unit.lessons.find((l) => l.id === lessonId);
    if (ref) {
      unitTitle = unit.title;
      const concept = unit.concepts.find((c) => c.id === lesson.conceptId);
      conceptTitle = concept?.title ?? "";
      conceptSummary = concept?.summary;
    }
  }

  const prev = item.lessons[lessonIndex - 1];
  const next = item.lessons[lessonIndex + 1];

  return (
    <LessonPlayer
      key={lesson.id}
      lesson={lesson}
      courseSlug={item.course.id}
      courseId={item.course.id}
      courseTitle={item.course.title}
      courseSource={item.course.source}
      unitTitle={unitTitle}
      conceptTitle={conceptTitle}
      {...(conceptSummary !== undefined ? { conceptSummary } : {})}
      {...(prev ? { prevLessonId: prev.id } : {})}
      {...(next ? { nextLessonId: next.id } : {})}
      sourceLabel="Your course · saved in this browser"
      courseHref={`/my-courses/view/?id=${encodeURIComponent(item.course.id)}`}
      lessonHref={(id) => `/my-courses/lesson/?course=${encodeURIComponent(item.course.id)}&lesson=${encodeURIComponent(id)}`}
    />
  );
}
