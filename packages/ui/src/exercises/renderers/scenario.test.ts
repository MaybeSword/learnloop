import { describe, expect, it } from "vitest";
import { scenarioRenderer } from "./scenario.js";

const exercise = {
  id: "ex-scenario-1",
  type: "scenario" as const,
  prompt: "Choose the best response.",
  situation: "A user reports a bug in production.",
  choices: [
    { id: "c1", text: "Ignore it", outcome: "The bug worsens." },
    { id: "c2", text: "Investigate and patch", outcome: "The bug is fixed." },
  ],
  correctChoiceId: "c2",
  hint: "Think about user impact.",
  explanation: "Quick triage limits production impact.",
};

describe("scenarioRenderer", () => {
  it("has the scenario type", () => {
    expect(scenarioRenderer.type).toBe("scenario");
  });

  it("marks the best choice correct and includes its outcome", () => {
    const feedback = scenarioRenderer.grade(exercise, "c2");
    expect(feedback.correct).toBe(true);
    expect(feedback.message).toMatch(/correct/i);
    expect(feedback.message).toContain("The bug is fixed.");
    expect(feedback.explanation).toBe(exercise.explanation);
  });

  it("marks another choice incorrect and includes its outcome", () => {
    const feedback = scenarioRenderer.grade(exercise, "c1");
    expect(feedback.correct).toBe(false);
    expect(feedback.message).toContain("The bug worsens.");
  });

  it("handles an unknown choice id", () => {
    const feedback = scenarioRenderer.grade(exercise, "nonexistent");
    expect(feedback.correct).toBe(false);
    expect(feedback.message).toMatch(/available options/i);
  });

  it("returns the hint", () => {
    expect(scenarioRenderer.getHint(exercise)).toBe(exercise.hint);
  });
});
