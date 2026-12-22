import { describe, expect, it } from "vitest";
import { clozeRenderer } from "./cloze.js";

const exercise = {
  id: "ex1",
  prompt: "Fill in the blank.",
  type: "cloze" as const,
  text: "The capital of France is ___.",
  blanks: [{ id: "b1", answers: ["Paris", "paris"] }],
  hint: "City of lights.",
};

describe("clozeRenderer", () => {
  it("accepts a matching answer, case-insensitively", () => {
    const feedback = clozeRenderer.grade(exercise, { b1: "PARIS" });
    expect(feedback.correct).toBe(true);
  });

  it("rejects a wrong or missing answer", () => {
    expect(clozeRenderer.grade(exercise, { b1: "London" }).correct).toBe(false);
    expect(clozeRenderer.grade(exercise, {}).correct).toBe(false);
  });

  it("returns the hint", () => {
    expect(clozeRenderer.getHint(exercise)).toBe(exercise.hint);
  });
});
