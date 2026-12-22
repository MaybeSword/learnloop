import { expect, it, vi } from "vitest";
import { SEED_COURSE, loadSeedLesson } from "../apps/mobile/src/content/seedCourse";
import { isStubSupported } from "../apps/mobile/src/lesson/LessonRenderer";

// Only the native storage boundary survives the module reset, as serialized strings.
vi.mock("@react-native-async-storage/async-storage", () => {
  const disk = new Map<string, string>();
  return {
    default: {
      getItem: async (key: string) => disk.get(key) ?? null,
      setItem: async (key: string, value: string) => {
        disk.set(key, value);
      },
    },
  };
});

it("retains the finished fractions lesson and advances the roadmap after relaunch", async () => {
  const store = await import("../apps/mobile/src/state/progressStore");
  expect(await store.loadProgress()).toBeNull();
  const progress = store.createProgress("Fractions");
  await store.saveProgress(progress);
  expect(SEED_COURSE).toMatchObject({
    id: progress.courseId,
    source: "seeded",
    title: expect.stringMatching(/fractions/i),
  });

  const [first, second] = store.allLessonRefs();
  const lesson = loadSeedLesson(first!.id);
  expect(store.nextRecommendation(progress)).toEqual({
    kind: "learn",
    conceptId: lesson.conceptId,
  });
  expect(lesson.sections.map((section) => section.type)).toEqual([
    "intro",
    "why_it_matters",
    "example",
    "guided_practice",
    "test",
    "feedback",
    "application",
  ]);

  // The screen grades inline. Supply learner answers independently of the seed keys.
  const practice = lesson.sections.find((section) => section.type === "guided_practice");
  const question = practice?.exercises[0];
  if (question?.type !== "mcq") throw new Error("Expected denominator practice");
  expect(isStubSupported(question)).toBe(true);
  expect(question.options.find((option) => option.text === "4")?.id).toBe(question.correctOptionId);

  const assessment = lesson.sections.find((section) => section.type === "test");
  expect(assessment?.exercises).toHaveLength(1);
  const item = assessment?.exercises[0];
  if (item?.type !== "true_false") throw new Error("Expected numerator assessment");
  expect(isStubSupported(item)).toBe(true);
  const score = Number(item.correctAnswer === true);
  const feedback = lesson.sections.find((section) => section.type === "feedback");
  expect(feedback?.content).toMatch(/numerators and denominators/i);
  const finished = store.recordLessonCompleted(progress, lesson.id, lesson.conceptId, score);
  expect(finished.events).toMatchObject([
    { type: "lesson_completed", lessonId: lesson.id, score: 1 },
    { type: "concept_reviewed", conceptId: lesson.conceptId, grade: 3 },
  ]);
  await store.saveProgress(finished);

  vi.resetModules();
  const restarted = await import("../apps/mobile/src/state/progressStore");
  const restored = await restarted.loadProgress();
  expect(restored).toEqual(finished);
  expect(restored).toMatchObject({ subject: "Fractions", completedLessonIds: [lesson.id] });
  expect(restarted.nextRecommendation(restored!)).toEqual({
    kind: "learn",
    conceptId: second!.conceptIds[0],
  });
});
