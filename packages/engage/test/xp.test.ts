import { describe, expect, it } from "vitest";
import { applyXp, createXpState, xpForEvent, XP_RULES } from "../src/xp.js";
import type { LearnerEvent } from "@learnloop/schema";

const answered = (correct: boolean): LearnerEvent => ({
  id: "e1",
  learnerId: "l1",
  occurredAt: "2026-01-01T00:00:00Z",
  type: "exercise_answered",
  exerciseId: "ex1",
  lessonId: "les1",
  correct,
  responseMs: 1000,
});

const lessonCompleted: LearnerEvent = {
  id: "e2",
  learnerId: "l1",
  occurredAt: "2026-01-01T00:00:00Z",
  type: "lesson_completed",
  lessonId: "les1",
  score: 1,
};

const lessonStarted: LearnerEvent = {
  id: "e3",
  learnerId: "l1",
  occurredAt: "2026-01-01T00:00:00Z",
  type: "lesson_started",
  lessonId: "les1",
};

describe("xpForEvent", () => {
  it("awards more XP for a correct answer than an incorrect one", () => {
    expect(xpForEvent(answered(true))).toBe(XP_RULES.exerciseCorrect);
    expect(xpForEvent(answered(false))).toBe(XP_RULES.exerciseIncorrect);
  });

  it("awards lesson-completion XP", () => {
    expect(xpForEvent(lessonCompleted)).toBe(XP_RULES.lessonCompleted);
  });

  it("awards nothing for events with no XP rule", () => {
    expect(xpForEvent(lessonStarted)).toBe(0);
  });
});

describe("applyXp", () => {
  it("accumulates XP across events", () => {
    let state = createXpState("l1");
    state = applyXp(state, answered(true));
    state = applyXp(state, lessonCompleted);
    expect(state.totalXp).toBe(XP_RULES.exerciseCorrect + XP_RULES.lessonCompleted);
  });

  it("leaves state untouched (same reference) for a zero-XP event", () => {
    const state = createXpState("l1");
    expect(applyXp(state, lessonStarted)).toBe(state);
  });
});
