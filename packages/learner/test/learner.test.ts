import { expect, it } from "vitest";
import { createEmptyCard, fsrs, Rating } from "ts-fsrs";
import { canTestOut, nextItem, reviewConcept, type Review } from "../src/index.js";

const now = new Date("2026-01-01T00:00:00Z");
const lesson = { id: "lesson", title: "Basics", conceptIds: ["a", "b"] };

function review(grade: Review["grade"], conceptId = "a", time = now): Review {
  return {
    type: "concept_reviewed",
    id: conceptId + time.toISOString(),
    learnerId: "one",
    occurredAt: time.toISOString(),
    conceptId,
    grade,
  };
}

it("maps schema grades to FSRS and schedules from event time", () => {
  const engine = fsrs({ enable_fuzz: false });
  for (const grade of [0, 1, 2, 3] as const) {
    const rating = ([Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as const)[grade];
    const result = reviewConcept(review(grade));
    expect(result.card).toEqual(engine.next(createEmptyCard(now), now, rating).card);
    expect(+result.card.due).toBeGreaterThan(+now);
  }
});

it("retains scheduling history and reduces mastery after a lapse", () => {
  const first = reviewConcept(review(2));
  const snapshot = structuredClone(first);
  const next = reviewConcept(review(0, "a", first.card.due), first);
  expect(first).toEqual(snapshot);
  expect(first.mastery).toBe(0.45);
  expect(next.mastery).toBe(0.225);
  expect(next.card.reps).toBe(2);
});

it("rejects mixed histories and older events", () => {
  const state = reviewConcept(review(1));
  expect(() => reviewConcept(review(2, "b"), state)).toThrow(/concept/);
  expect(() => reviewConcept({ ...review(2), learnerId: "two" }, state)).toThrow(/learner/);
  expect(() => reviewConcept(review(2, "a", new Date(0)), state)).toThrow(RangeError);
});

it("requires current mastery of every concept to test out", () => {
  const first = reviewConcept(review(3));
  const second = reviewConcept(review(3, "a", first.card.due), first);
  const third = reviewConcept(review(3, "a", second.card.due), second);
  const history = new Map([["a", third]]);
  const at = second.card.due;
  expect(canTestOut(lesson, history, at)).toBe(false);
  history.set("b", reviewConcept(review(1, "b", at)));
  expect(canTestOut(lesson, history, at)).toBe(false);
  history.set("b", { ...third, conceptId: "b" });
  expect(canTestOut(lesson, history, at)).toBe(true);
  expect(canTestOut(lesson, history, third.card.due)).toBe(false);
  expect(canTestOut({ ...lesson, conceptIds: [] }, history, at)).toBe(false);
});

it("selects unseen concepts in order and waits for scheduled reviews", () => {
  const a = reviewConcept(review(2));
  const history = new Map([["a", a]]);
  expect(nextItem([lesson], new Map(), now)).toEqual({ kind: "learn", conceptId: "a" });
  expect(nextItem([lesson], history, now)).toEqual({ kind: "learn", conceptId: "b" });
  expect(nextItem([lesson], history, a.card.due)).toEqual({ kind: "review", conceptId: "a" });
  history.set("b", reviewConcept(review(3, "b")));
  expect(nextItem([lesson], history, now)).toBeNull();
});

it("prefers the oldest due card and breaks ties by weaker mastery", () => {
  const a = reviewConcept(review(3));
  const b = { ...a, conceptId: "b", mastery: 0.1 };
  const history = new Map([["a", a], ["b", b]]);
  expect(nextItem([lesson], history, a.card.due)?.conceptId).toBe("b");
  history.set("a", { ...a, card: { ...a.card, due: now } });
  expect(nextItem([lesson], history, a.card.due)?.conceptId).toBe("a");
});
