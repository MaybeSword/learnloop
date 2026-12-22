import type { LessonRef } from "@learnloop/schema";

/** One answer from a short diagnostic quiz, taken before a unit starts. */
export interface DiagnosticAnswer {
  conceptId: string;
  correct: boolean;
}

export interface PlacementResult {
  /** First lesson the learner still needs to take, or null if every lesson was skipped. */
  startLessonId: string | null;
  /** Concepts the diagnostic showed the learner already knows. */
  masteredConceptIds: string[];
  /** Lessons skipped because every concept they cover was answered correctly. */
  skippedLessonIds: string[];
}

/**
 * Place a learner within a unit's lessons from diagnostic answers, in lesson order.
 * A concept counts as known only if every diagnostic answer for it was correct; a
 * lesson is skipped only if every concept it covers is known. The first lesson with
 * any unknown concept becomes the start point, and lessons are never reordered.
 */
export function placeDiagnostic(
  lessons: readonly LessonRef[],
  answers: readonly DiagnosticAnswer[],
): PlacementResult {
  const knownByConcept = new Map<string, boolean>();
  for (const answer of answers) {
    const prior = knownByConcept.get(answer.conceptId) ?? true;
    knownByConcept.set(answer.conceptId, prior && answer.correct);
  }

  const masteredConceptIds: string[] = [];
  const skippedLessonIds: string[] = [];
  let startLessonId: string | null = null;

  for (const lesson of lessons) {
    const allKnown = lesson.conceptIds.every((id) => knownByConcept.get(id) === true);
    if (allKnown) {
      skippedLessonIds.push(lesson.id);
      for (const id of lesson.conceptIds) {
        if (!masteredConceptIds.includes(id)) masteredConceptIds.push(id);
      }
    } else if (startLessonId === null) {
      startLessonId = lesson.id;
    }
  }

  return { startLessonId, masteredConceptIds, skippedLessonIds };
}
