import { describe, expect, it } from "vitest";
import { trueFalseRenderer } from "./trueFalse.js";

const exercise = {
  id: "ex1",
  prompt: "True or false?",
  type: "true_false" as const,
  statement: "The sun rises in the east.",
  correctAnswer: true,
  hint: "Think about where the earth rotates.",
};

describe("trueFalseRenderer", () => {
  it("accepts the correct boolean", () => {
    const feedback = trueFalseRenderer.grade(exercise, true);
    expect(feedback.correct).toBe(true);
    expect(feedback.message).toMatch(/correct/i);
  });

  it("rejects the wrong boolean and explains the right answer", () => {
    const feedback = trueFalseRenderer.grade(exercise, false);
    expect(feedback.correct).toBe(false);
    expect(feedback.message).toMatch(/true/i);
  });

  it("returns the hint", () => {
    expect(trueFalseRenderer.getHint(exercise)).toBe(exercise.hint);
  });
});
