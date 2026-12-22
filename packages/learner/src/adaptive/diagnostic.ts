import type { LessonRef } from "@learnloop/schema";
import { canTestOut, reviewConcept, type Progress, type Review } from "../index.js";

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
  /** Lessons skipped because the PRD test-out check passed for every concept they cover. */
  skippedLessonIds: string[];
}

const DIAGNOSTIC_LEARNER_ID = "diagnostic";

/**
 * Place a learner within a unit's lessons from a diagnostic quiz, in lesson
 * order. Each answer is folded one at a time through the same FSRS path a
 * real review takes (`reviewConcept`), building ordinary `Progress`. A lesson
 * is skipped only when `canTestOut` — the PRD's own test-out rule, requiring
 * mastery >= 0.8 and a still-current card — passes for every concept it
 * covers, so a single correct answer can never skip a lesson on its own; it
 * takes the same repeated, strong evidence a real test-out would.
 */
export function placeDiagnostic(
  lessons: readonly LessonRef[],
  answers: readonly DiagnosticAnswer[],
  now: Date,
): PlacementResult {
  const history = new Map<string, Progress>();
  let sequence = 0;
  for (const answer of answers) {
    const grade: Review["grade"] = answer.correct ? 3 : 0;
    const event: Review = {
      type: "concept_reviewed",
      id: `diagnostic-${answer.conceptId}-${sequence++}`,
      learnerId: DIAGNOSTIC_LEARNER_ID,
      occurredAt: now.toISOString(),
      conceptId: answer.conceptId,
      grade,
    };
    history.set(answer.conceptId, reviewConcept(event, history.get(answer.conceptId)));
  }

  const masteredConceptIds: string[] = [];
  const skippedLessonIds: string[] = [];
  let startLessonId: string | null = null;

  for (const lesson of lessons) {
    if (canTestOut(lesson, history, now)) {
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
