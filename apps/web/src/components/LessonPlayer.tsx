"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CourseSource, Lesson } from "@learnloop/schema";
import { ExerciseCard } from "./ExerciseCard";
import { computeTestScore, type GradeResult } from "@/lib/grading";
import { SECTION_META, SOURCE_META } from "@/lib/lessonMeta";
import { loadProgress, recordLessonCompletion, saveProgress } from "@/lib/progress";
import { loadSettings } from "@/lib/settings";

interface LessonPlayerProps {
  lesson: Lesson;
  courseSlug: string;
  courseId: string;
  courseTitle: string;
  courseSource: CourseSource;
  unitTitle: string;
  conceptTitle: string;
  conceptSummary?: string;
  prevLessonId?: string;
  nextLessonId?: string;
}

export function LessonPlayer({
  lesson,
  courseSlug,
  courseId,
  courseTitle,
  courseSource,
  unitTitle,
  conceptTitle,
  conceptSummary,
  prevLessonId,
  nextLessonId,
}: LessonPlayerProps) {
  const [sectionIndex, setSectionIndex] = useState(0);
  const [maxUnlockedIndex, setMaxUnlockedIndex] = useState(0);
  const [results, setResults] = useState<Record<string, GradeResult>>({});
  const [autoShowHint, setAutoShowHint] = useState(false);
  const [completedScore, setCompletedScore] = useState<number | null>(null);

  useEffect(() => {
    const settings = loadSettings();
    setAutoShowHint(settings.showHintsAutomatically);
  }, []);

  const currentSection = lesson.sections[sectionIndex];
  const isLastSection = sectionIndex === lesson.sections.length - 1;

  const testSection = useMemo(
    () => lesson.sections.find((section) => section.type === "test"),
    [lesson.sections],
  );
  const testScoreSummary = useMemo(() => {
    const exercises =
      testSection && "exercises" in testSection ? testSection.exercises : [];
    return computeTestScore(exercises, results);
  }, [testSection, results]);

  function handleExerciseResult(exerciseId: string, result: GradeResult) {
    setResults((prev) => ({
      ...prev,
      [exerciseId]: result,
    }));
  }

  function goToStep(index: number) {
    if (index < 0 || index > maxUnlockedIndex || index >= lesson.sections.length) return;
    setSectionIndex(index);
  }

  function handleContinue() {
    if (isLastSection) {
      const currentProgress = loadProgress();
      const updated = recordLessonCompletion(currentProgress, {
        lessonId: lesson.id,
        courseId,
        score: testScoreSummary.score,
      });
      saveProgress(updated);
      setCompletedScore(testScoreSummary.score);
      return;
    }
    const nextIndex = sectionIndex + 1;
    setSectionIndex(nextIndex);
    setMaxUnlockedIndex((prev) => Math.max(prev, nextIndex));
  }

  function handleRestart() {
    setSectionIndex(0);
    setMaxUnlockedIndex(0);
    setResults({});
    setCompletedScore(null);
  }

  if (completedScore !== null) {
    const percent = Math.round(completedScore * 100);
    return (
      <article className="mx-auto max-w-2xl space-y-6 rounded-card border border-line bg-surface p-8 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ok-soft px-3 py-1 font-mono text-xs font-medium text-ok">
            Lesson complete
          </span>
          <span className="rounded-full bg-mineral-soft px-3 py-1 font-mono text-xs font-medium text-mineral">
            {SOURCE_META[courseSource].label}
          </span>
        </div>

        <div>
          <h1 className="font-serif text-3xl font-semibold text-ink">{lesson.title}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Saved in this browser&apos;s local storage. No data left your device.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-canvas/70 p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
              Knowledge check
            </p>
            <p className="mt-1 font-serif text-2xl font-semibold text-ink">
              {testScoreSummary.correctCount} / {testScoreSummary.totalCount}
            </p>
            <p className="text-xs text-ink-muted">{percent}% on graded test items</p>
          </div>
          <div className="rounded-xl border border-line bg-canvas/70 p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">Concept</p>
            <p className="mt-1 text-base font-semibold text-ink">{conceptTitle}</p>
            <p className="text-xs text-ink-muted">{unitTitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {nextLessonId && (
            <Link
              href={`/lessons/${nextLessonId}/`}
              className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-ink hover:opacity-90"
            >
              Next lesson
            </Link>
          )}
          <Link
            href={`/library/${courseSlug}/`}
            className="rounded-lg border border-line bg-surface-muted px-4 py-2.5 text-sm font-medium text-ink hover:border-ink/30"
          >
            Back to {courseTitle}
          </Link>
          <button
            type="button"
            onClick={handleRestart}
            className="rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-ink-muted hover:text-ink"
          >
            Practice again
          </button>
        </div>
      </article>
    );
  }

  if (!currentSection) {
    return null;
  }

  const meta = SECTION_META[currentSection.type];
  const progressPercent = Math.round(((sectionIndex + 1) / lesson.sections.length) * 100);

  return (
    <div className="space-y-6">
      {/* Breadcrumb & metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-muted">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/library/${courseSlug}/`} className="hover:text-ink hover:underline">
            {courseTitle}
          </Link>
          <span aria-hidden="true">/</span>
          <span>{unitTitle}</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-mineral-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-mineral">
          {SOURCE_META[courseSource].label}
        </span>
      </div>

      {/* Title */}
      <header className="space-y-2">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {lesson.title}
        </h1>
        {conceptSummary && <p className="max-w-2xl text-sm text-ink-muted">{conceptSummary}</p>}
      </header>

      {/* Teach-before-test stepper */}
      <nav
        aria-label="Lesson steps"
        className="rounded-card border border-line bg-surface p-4 shadow-card"
      >
        <div className="mb-3 flex items-center justify-between text-xs text-ink-muted">
          <span className="font-mono uppercase tracking-wider">
            Step {sectionIndex + 1} of {lesson.sections.length} · Teach before test
          </span>
          <span className="font-mono">{progressPercent}%</span>
        </div>
        <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <ol className="flex flex-wrap gap-1.5">
          {lesson.sections.map((section, index) => {
            const stepMeta = SECTION_META[section.type];
            const unlocked = index <= maxUnlockedIndex;
            const active = index === sectionIndex;
            return (
              <li key={section.id}>
                <button
                  type="button"
                  disabled={!unlocked}
                  aria-current={active ? "step" : undefined}
                  onClick={() => goToStep(index)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active
                      ? "bg-ink text-canvas font-medium"
                      : unlocked
                        ? "bg-surface-muted text-ink hover:bg-accent-soft"
                        : "cursor-not-allowed bg-canvas text-ink-muted/60"
                  }`}
                >
                  {index + 1}. {stepMeta.shortLabel}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Active section */}
      <article className="space-y-5">
        <div className="rounded-card border border-line bg-surface p-6 shadow-card">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-accent">
              {meta.phase}
            </span>
            <h2 className="font-serif text-2xl font-semibold text-ink">{meta.label}</h2>
          </div>
          <p className="mt-1 text-xs text-ink-muted">{meta.description}</p>

          {"content" in currentSection && (
            <p className="mt-5 max-w-3xl font-serif text-lg leading-relaxed text-ink">
              {currentSection.content}
            </p>
          )}
        </div>

        {"exercises" in currentSection && currentSection.exercises && (
          <div className="space-y-4">
            {currentSection.exercises.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                autoShowHint={autoShowHint}
                {...(results[exercise.id] !== undefined ? { result: results[exercise.id] } : {})}
                onResult={handleExerciseResult}
              />
            ))}
          </div>
        )}
      </article>

      {/* Step navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <div className="flex items-center gap-2">
          {sectionIndex > 0 ? (
            <button
              type="button"
              onClick={() => setSectionIndex((i) => Math.max(0, i - 1))}
              className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-ink/30"
            >
              Previous step
            </button>
          ) : prevLessonId ? (
            <Link
              href={`/lessons/${prevLessonId}/`}
              className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-muted hover:text-ink"
            >
              Previous lesson
            </Link>
          ) : (
            <Link
              href={`/library/${courseSlug}/`}
              className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-muted hover:text-ink"
            >
              Course map
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={handleContinue}
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink transition-opacity hover:opacity-90"
        >
          {isLastSection ? "Finish lesson" : "Continue"}
        </button>
      </div>
    </div>
  );
}
