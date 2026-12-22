import { expect, it } from "vitest";
import { placeDiagnostic } from "../../src/adaptive/diagnostic.js";

const lessons = [
  { id: "l1", title: "First", conceptIds: ["a", "b"] },
  { id: "l2", title: "Second", conceptIds: ["c"] },
  { id: "l3", title: "Third", conceptIds: ["d", "e"] },
];

it("skips lessons whose concepts were all answered correctly", () => {
  const result = placeDiagnostic(lessons, [
    { conceptId: "a", correct: true },
    { conceptId: "b", correct: true },
    { conceptId: "c", correct: true },
  ]);
  expect(result.skippedLessonIds).toEqual(["l1", "l2"]);
  expect(result.startLessonId).toBe("l3");
  expect(result.masteredConceptIds).toEqual(["a", "b", "c"]);
});

it("requires every concept in a lesson to be known before skipping it", () => {
  const result = placeDiagnostic(lessons, [
    { conceptId: "a", correct: true },
    { conceptId: "b", correct: false },
  ]);
  expect(result.skippedLessonIds).toEqual([]);
  expect(result.startLessonId).toBe("l1");
  expect(result.masteredConceptIds).toEqual([]);
});

it("treats a concept with no diagnostic answer as unknown", () => {
  const result = placeDiagnostic(lessons, []);
  expect(result.startLessonId).toBe("l1");
  expect(result.skippedLessonIds).toEqual([]);
});

it("requires every answer for a concept to be correct, not just one", () => {
  const result = placeDiagnostic(lessons, [
    { conceptId: "a", correct: true },
    { conceptId: "a", correct: false },
    { conceptId: "b", correct: true },
  ]);
  expect(result.skippedLessonIds).toEqual([]);
  expect(result.startLessonId).toBe("l1");
});

it("places at null when every lesson is skipped", () => {
  const result = placeDiagnostic(lessons, [
    { conceptId: "a", correct: true },
    { conceptId: "b", correct: true },
    { conceptId: "c", correct: true },
    { conceptId: "d", correct: true },
    { conceptId: "e", correct: true },
  ]);
  expect(result.startLessonId).toBeNull();
  expect(result.skippedLessonIds).toEqual(["l1", "l2", "l3"]);
});

it("handles an empty lesson list", () => {
  const result = placeDiagnostic([], [{ conceptId: "a", correct: true }]);
  expect(result).toEqual({ startLessonId: null, masteredConceptIds: [], skippedLessonIds: [] });
});
