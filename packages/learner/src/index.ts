import type { Concept, LearnerEvent, LessonRef } from "@learnloop/schema";
import { createEmptyCard, fsrs, Rating, type Card } from "ts-fsrs";

export * from "./adaptive/index.js";

export type Review = Extract<LearnerEvent, { type: "concept_reviewed" }>;
export interface Progress {
  learnerId: string;
  conceptId: Concept["id"];
  card: Card;
  mastery: number;
}

const ratings = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const;
const evidence = [0, 0.5, 0.9, 1] as const;
const scheduler = fsrs({ enable_fuzz: false });

/** Apply each review once in time order. Recent evidence carries half the weight. */
export function reviewConcept(event: Review, previous?: Progress): Progress {
  const { conceptId, learnerId, grade } = event;
  const now = new Date(event.occurredAt);
  if (previous && (previous.conceptId !== conceptId || previous.learnerId !== learnerId)) {
    throw new Error("Review belongs to a different learner or concept");
  }
  if (previous?.card.last_review && previous.card.last_review > now) {
    throw new RangeError("Out-of-order review");
  }
  const current = previous?.card ?? createEmptyCard<Card>(now);
  const { card } = scheduler.next(current, now, ratings[grade]);
  return { learnerId, conceptId, card, mastery: ((previous?.mastery ?? 0) + evidence[grade]) / 2 };
}

type History = ReadonlyMap<Concept["id"], Progress>;

function mastered(progress: Progress | undefined, now: Date): boolean {
  return !!progress && progress.mastery >= 0.8 && progress.card.due > now;
}

/** Skip a lesson only when every concept has strong, current evidence. */
export function canTestOut(lesson: LessonRef, history: History, now: Date): boolean {
  return lesson.conceptIds.length > 0 && lesson.conceptIds.every(id => mastered(history.get(id), now));
}

/**
 * Supply one learner's history keyed by concept ID. Prioritize overdue reviews,
 * then unseen concepts in curriculum order. Scheduled cards wait until due.
 */
export function nextItem(lessons: readonly LessonRef[], history: History, now: Date) {
  let due: Progress | undefined;
  let unseen: string | undefined;
  for (const lesson of lessons) {
    for (const id of lesson.conceptIds) {
      const item = history.get(id);
      if (!item) {
        unseen ??= id;
      } else if (item.card.due <= now && (!due || item.card.due < due.card.due ||
        (+item.card.due === +due.card.due && item.mastery < due.mastery))) {
        due = item;
      }
    }
  }
  if (due) return { kind: "review", conceptId: due.conceptId } as const;
  return unseen ? { kind: "learn", conceptId: unseen } as const : null;
}
