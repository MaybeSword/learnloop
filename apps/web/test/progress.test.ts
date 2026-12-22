import { describe, expect, it } from "vitest";
import {
  EMPTY_PROGRESS,
  clearProgress,
  getCourseCompletionSummary,
  loadProgress,
  parseProgress,
  recordLessonCompletion,
  saveProgress,
} from "../src/lib/progress";
import type { StorageLike } from "../src/lib/settings";

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

describe("web local progress", () => {
  it("handles empty and malformed payloads safely", () => {
    expect(parseProgress(null)).toEqual(EMPTY_PROGRESS);
    expect(parseProgress("bad")).toEqual(EMPTY_PROGRESS);
    expect(parseProgress('{"completedLessons":{"a":{"lessonId":1}}}')).toEqual(EMPTY_PROGRESS);
  });

  it("records best score and attempt count across retries", () => {
    const first = recordLessonCompletion(EMPTY_PROGRESS, {
      lessonId: "lesson-1",
      courseId: "course-1",
      score: 0.5,
      completedAt: "2026-12-22T12:00:00.000Z",
    });
    const second = recordLessonCompletion(first, {
      lessonId: "lesson-1",
      courseId: "course-1",
      score: 1,
      completedAt: "2026-12-22T12:05:00.000Z",
    });
    const third = recordLessonCompletion(second, {
      lessonId: "lesson-1",
      courseId: "course-1",
      score: 0.25,
      completedAt: "2026-12-22T12:10:00.000Z",
    });

    expect(third.completedLessons["lesson-1"]).toEqual({
      lessonId: "lesson-1",
      courseId: "course-1",
      completedAt: "2026-12-22T12:10:00.000Z",
      bestScore: 1,
      attempts: 3,
    });
  });

  it("computes course summary and persists/clears via storage", () => {
    const storage = createMemoryStorage();
    const progress = recordLessonCompletion(EMPTY_PROGRESS, {
      lessonId: "lesson-1",
      courseId: "course-1",
      score: 1,
    });
    saveProgress(progress, storage);

    const loaded = loadProgress(storage);
    expect(getCourseCompletionSummary(loaded, ["lesson-1", "lesson-2"])).toEqual({
      completedCount: 1,
      totalCount: 2,
      percent: 50,
    });

    const cleared = clearProgress(storage);
    expect(cleared).toEqual(EMPTY_PROGRESS);
    expect(loadProgress(storage)).toEqual(EMPTY_PROGRESS);
  });
});
