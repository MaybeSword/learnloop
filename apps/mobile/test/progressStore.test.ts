import { describe, expect, it, vi, beforeEach } from "vitest";

const store = new Map<string, string>();

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: async (key: string) => store.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: async (key: string) => {
      store.delete(key);
    },
  },
}));

import {
  allLessonRefs,
  clearProgress,
  createProgress,
  isLessonTestable,
  loadProgress,
  nextRecommendation,
  recordLessonCompleted,
  saveProgress,
} from "../src/state/progressStore";

beforeEach(async () => {
  store.clear();
});

describe("progressStore", () => {
  it("creates progress for a subject with no completed lessons", () => {
    const progress = createProgress("Fractions");
    expect(progress.subject).toBe("Fractions");
    expect(progress.completedLessonIds).toEqual([]);
    expect(progress.events).toEqual([]);
  });

  it("persists and reloads progress across a simulated relaunch", async () => {
    const progress = createProgress("Fractions");
    await saveProgress(progress);
    const reloaded = await loadProgress();
    expect(reloaded).toEqual(progress);
  });

  it("returns null when nothing has been saved, and clears correctly", async () => {
    expect(await loadProgress()).toBeNull();
    await saveProgress(createProgress("Fractions"));
    await clearProgress();
    expect(await loadProgress()).toBeNull();
  });

  it("records a lesson completion, updating completedLessonIds and the event log", () => {
    const progress = createProgress("Fractions");
    const lesson = allLessonRefs()[0]!;
    const updated = recordLessonCompleted(progress, lesson.id, lesson.conceptIds[0]!, 1);
    expect(updated.completedLessonIds).toEqual([lesson.id]);
    expect(updated.events).toHaveLength(2);
    expect(updated.events.map((e) => e.type)).toEqual(["lesson_completed", "concept_reviewed"]);
  });

  it("is idempotent: completing the same lesson twice does not duplicate the id", () => {
    const progress = createProgress("Fractions");
    const lesson = allLessonRefs()[0]!;
    const once = recordLessonCompleted(progress, lesson.id, lesson.conceptIds[0]!, 1);
    const twice = recordLessonCompleted(once, lesson.id, lesson.conceptIds[0]!, 1);
    expect(twice.completedLessonIds).toEqual([lesson.id]);
  });

  it("recommends the first unseen concept before anything has been completed", () => {
    const progress = createProgress("Fractions");
    const rec = nextRecommendation(progress);
    expect(rec?.kind).toBe("learn");
  });

  it("does not allow testing out of a lesson with no review history", () => {
    const progress = createProgress("Fractions");
    const lesson = allLessonRefs()[0]!;
    expect(isLessonTestable(progress, lesson.id)).toBe(false);
  });

  it("allows testing out once a concept has strong, current mastery evidence", () => {
    const lesson = allLessonRefs()[0]!;
    let progress = createProgress("Fractions");
    // A string of "easy" reviews drives mastery above the test-out threshold.
    for (let i = 0; i < 4; i++) {
      progress = recordLessonCompleted(progress, lesson.id, lesson.conceptIds[0]!, 1);
    }
    expect(isLessonTestable(progress, lesson.id)).toBe(true);
  });
});
