import { expect, it } from "vitest";
import { placeDiagnostic } from "../../src/adaptive/diagnostic.js";

const now = new Date("2026-01-01T00:00:00Z");

const lessons = [
  { id: "l1", title: "First", conceptIds: ["a", "b"] },
  { id: "l2", title: "Second", conceptIds: ["c"] },
  { id: "l3", title: "Third", conceptIds: ["d", "e"] },
];

function correct(conceptId: string, times: number): { conceptId: string; correct: boolean }[] {
  return Array.from({ length: times }, () => ({ conceptId, correct: true }));
}

it("does not skip a one-concept lesson on a single correct answer", () => {
  const single = [{ id: "l", title: "Only", conceptIds: ["x"] }];
  const result = placeDiagnostic(single, [{ conceptId: "x", correct: true }], now);
  expect(result.skippedLessonIds).toEqual([]);
  expect(result.startLessonId).toBe("l");
  expect(result.masteredConceptIds).toEqual([]);
});

it("skips a lesson once the test-out check passes for every one of its concepts", () => {
  const result = placeDiagnostic(lessons, [...correct("a", 3), ...correct("b", 3), ...correct("c", 3)], now);
  expect(result.skippedLessonIds).toEqual(["l1", "l2"]);
  expect(result.startLessonId).toBe("l3");
  expect(result.masteredConceptIds).toEqual(["a", "b", "c"]);
});

it("requires every concept in a lesson to pass test-out before skipping it", () => {
  const result = placeDiagnostic(lessons, [...correct("a", 3), { conceptId: "b", correct: true }], now);
  expect(result.skippedLessonIds).toEqual([]);
  expect(result.startLessonId).toBe("l1");
  expect(result.masteredConceptIds).toEqual([]);
});

it("treats a concept with no diagnostic answer as unknown", () => {
  const result = placeDiagnostic(lessons, [], now);
  expect(result.startLessonId).toBe("l1");
  expect(result.skippedLessonIds).toEqual([]);
});

it("places at null when every lesson passes test-out", () => {
  const result = placeDiagnostic(
    lessons,
    [...correct("a", 3), ...correct("b", 3), ...correct("c", 3), ...correct("d", 3), ...correct("e", 3)],
    now,
  );
  expect(result.startLessonId).toBeNull();
  expect(result.skippedLessonIds).toEqual(["l1", "l2", "l3"]);
});

it("handles an empty lesson list", () => {
  const result = placeDiagnostic([], [{ conceptId: "a", correct: true }], now);
  expect(result).toEqual({ startLessonId: null, masteredConceptIds: [], skippedLessonIds: [] });
});

it("never skips on incorrect answers alone, however many", () => {
  const result = placeDiagnostic(
    [{ id: "l", title: "Only", conceptIds: ["x"] }],
    [{ conceptId: "x", correct: false }, { conceptId: "x", correct: false }, { conceptId: "x", correct: false }],
    now,
  );
  expect(result.skippedLessonIds).toEqual([]);
  expect(result.startLessonId).toBe("l");
});
