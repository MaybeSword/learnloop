import AsyncStorage from "@react-native-async-storage/async-storage";
import type { LearnerEvent } from "@learnloop/schema";
import { canTestOut, nextItem, reviewConcept, type Progress } from "@learnloop/learner";
import { SEED_COURSE } from "../content/seedCourse";

const STORAGE_KEY = "learnloop.progress.v1";
const LEARNER_ID = "local-learner";

export interface StoredProgress {
  subject: string;
  courseId: string;
  completedLessonIds: string[];
  events: LearnerEvent[];
}

export function createProgress(subject: string): StoredProgress {
  return {
    subject,
    courseId: SEED_COURSE.id,
    completedLessonIds: [],
    events: [],
  };
}

export async function loadProgress(): Promise<StoredProgress | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredProgress;
  } catch {
    return null;
  }
}

export async function saveProgress(progress: StoredProgress): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export async function clearProgress(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

let eventCounter = 0;
function makeEventId(): string {
  eventCounter += 1;
  return `evt-${Date.now()}-${eventCounter}`;
}

export function recordLessonCompleted(
  progress: StoredProgress,
  lessonId: string,
  conceptId: string,
  score: number,
): StoredProgress {
  const now = new Date().toISOString();
  const completedEvent: LearnerEvent = {
    id: makeEventId(),
    learnerId: LEARNER_ID,
    occurredAt: now,
    type: "lesson_completed",
    lessonId,
    score,
  };
  const reviewedEvent: LearnerEvent = {
    id: makeEventId(),
    learnerId: LEARNER_ID,
    occurredAt: now,
    type: "concept_reviewed",
    conceptId,
    grade: score >= 0.9 ? 3 : score >= 0.6 ? 2 : score > 0 ? 1 : 0,
  };
  return {
    ...progress,
    completedLessonIds: progress.completedLessonIds.includes(lessonId)
      ? progress.completedLessonIds
      : [...progress.completedLessonIds, lessonId],
    events: [...progress.events, completedEvent, reviewedEvent],
  };
}

/** Rebuild per-concept FSRS history from the stored event log. */
export function buildHistory(progress: StoredProgress): Map<string, Progress> {
  const history = new Map<string, Progress>();
  for (const event of progress.events) {
    if (event.type !== "concept_reviewed") continue;
    const previous = history.get(event.conceptId);
    history.set(event.conceptId, reviewConcept(event, previous));
  }
  return history;
}

export function allLessonRefs() {
  return SEED_COURSE.units.flatMap((unit) => unit.lessons);
}

export function nextRecommendation(progress: StoredProgress, now = new Date()) {
  const history = buildHistory(progress);
  return nextItem(allLessonRefs(), history, now);
}

export function isLessonTestable(progress: StoredProgress, lessonId: string, now = new Date()): boolean {
  const lesson = allLessonRefs().find((l) => l.id === lessonId);
  if (!lesson) return false;
  return canTestOut(lesson, buildHistory(progress), now);
}
