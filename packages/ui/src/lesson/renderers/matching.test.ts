import { describe, expect, it } from "vitest";
import { matchingRenderer } from "./matching.js";

const exercise = {
  id: "ex1",
  prompt: "Match the term to its definition.",
  type: "matching" as const,
  pairs: [
    { id: "p1", left: "Mitochondria", right: "Powerhouse of the cell" },
    { id: "p2", left: "Nucleus", right: "Control center" },
  ],
  hint: "Think biology 101.",
};

describe("matchingRenderer", () => {
  it("accepts when every pair is matched correctly", () => {
    const feedback = matchingRenderer.grade(exercise, {
      p1: "Powerhouse of the cell",
      p2: "Control center",
    });
    expect(feedback.correct).toBe(true);
  });

  it("rejects when any pair is mismatched", () => {
    const feedback = matchingRenderer.grade(exercise, {
      p1: "Control center",
      p2: "Powerhouse of the cell",
    });
    expect(feedback.correct).toBe(false);
  });

  it("returns the hint", () => {
    expect(matchingRenderer.getHint(exercise)).toBe(exercise.hint);
  });
});
