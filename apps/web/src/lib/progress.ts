import { getBrowserStorage, type StorageLike } from "./settings";

export interface LessonCompletionRecord {
  lessonId: string;
  courseId: string;
  completedAt: string;
  bestScore: number;
  attempts: number;
}

export interface WebProgress {
  completedLessons: Record<string, LessonCompletionRecord>;
}

export const PROGRESS_STORAGE_KEY = "plinth.web.progress.v1";

export const EMPTY_PROGRESS: WebProgress = {
  completedLessons: {},
};

function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function parseProgress(raw: string | null): WebProgress {
  if (!raw) return { completedLessons: {} };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return { completedLessons: {} };
    }
    const completedRaw = (parsed as Record<string, unknown>)["completedLessons"];
    if (typeof completedRaw !== "object" || completedRaw === null) {
      return { completedLessons: {} };
    }

    const completedLessons: Record<string, LessonCompletionRecord> = {};
    for (const [key, value] of Object.entries(completedRaw as Record<string, unknown>)) {
      if (typeof value !== "object" || value === null) continue;
      const rec = value as Record<string, unknown>;
      const lessonId = rec["lessonId"];
      const courseId = rec["courseId"];
      const completedAt = rec["completedAt"];
      const bestScore = rec["bestScore"];
      const attempts = rec["attempts"];
      if (
        typeof lessonId === "string" &&
        typeof courseId === "string" &&
        typeof completedAt === "string" &&
        typeof bestScore === "number" &&
        typeof attempts === "number"
      ) {
        completedLessons[key] = {
          lessonId,
          courseId,
          completedAt,
          bestScore: clampScore(bestScore),
          attempts: Math.max(1, Math.round(attempts)),
        };
      }
    }
    return { completedLessons };
  } catch {
    return { completedLessons: {} };
  }
}

export function recordLessonCompletion(
  progress: WebProgress,
  input: {
    lessonId: string;
    courseId: string;
    score: number;
    completedAt?: string;
  },
): WebProgress {
  const existing = progress.completedLessons[input.lessonId];
  const score = clampScore(input.score);
  const nextRecord: LessonCompletionRecord = {
    lessonId: input.lessonId,
    courseId: input.courseId,
    completedAt: input.completedAt ?? new Date().toISOString(),
    bestScore: existing ? Math.max(existing.bestScore, score) : score,
    attempts: existing ? existing.attempts + 1 : 1,
  };
  return {
    completedLessons: {
      ...progress.completedLessons,
      [input.lessonId]: nextRecord,
    },
  };
}

export interface CourseCompletionSummary {
  completedCount: number;
  totalCount: number;
  percent: number;
}

export function getCourseCompletionSummary(
  progress: WebProgress,
  lessonIds: readonly string[],
): CourseCompletionSummary {
  const totalCount = lessonIds.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percent: 0 };
  }
  const completedCount = lessonIds.filter(
    (id) => progress.completedLessons[id] !== undefined,
  ).length;
  return {
    completedCount,
    totalCount,
    percent: Math.round((completedCount / totalCount) * 100),
  };
}

export function loadProgress(storage: StorageLike | null = getBrowserStorage()): WebProgress {
  if (!storage) return { completedLessons: {} };
  return parseProgress(storage.getItem(PROGRESS_STORAGE_KEY));
}

export function saveProgress(
  progress: WebProgress,
  storage: StorageLike | null = getBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota/privacy-mode storage errors.
  }
}

export function clearProgress(storage: StorageLike | null = getBrowserStorage()): WebProgress {
  if (storage) {
    try {
      storage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
  return { completedLessons: {} };
}
