import { describe, expect, it } from "vitest";
import { mcqRenderer } from "./mcq.js";

const exercise = {
  id: "ex1",
  prompt: "Which planet is closest to the sun?",
  type: "mcq" as const,
  options: [
    { id: "a", text: "Venus" },
    { id: "b", text: "Mercury" },
  ],
  correctOptionId: "b",
  hint: "It's named after a Roman god of speed.",
  explanation: "Mercury orbits closest to the sun.",
};

describe("mcqRenderer", () => {
  it("marks the correct option as correct", () => {
    const feedback = mcqRenderer.grade(exercise, "b");
    expect(feedback.correct).toBe(true);
    expect(feedback.message).toMatch(/correct/i);
    expect(feedback.explanation).toBe(exercise.explanation);
  });

  it("marks a wrong option as incorrect", () => {
    const feedback = mcqRenderer.grade(exercise, "a");
    expect(feedback.correct).toBe(false);
    expect(feedback.message).not.toMatch(/^correct/i);
  });

  it("returns the hint", () => {
    expect(mcqRenderer.getHint(exercise)).toBe(exercise.hint);
  });
});
