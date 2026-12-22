import { describe, expect, it } from "vitest";
import { flashcardRenderer } from "./flashcard.js";

const exercise = {
  id: "ex1",
  prompt: "Recall the definition.",
  type: "flashcard" as const,
  front: "Photosynthesis",
  back: "The process by which plants convert light into chemical energy.",
  hint: "It happens in chloroplasts.",
};

describe("flashcardRenderer", () => {
  it("marks correct when the learner self-reports knowing it", () => {
    const feedback = flashcardRenderer.grade(exercise, "knew");
    expect(feedback.correct).toBe(true);
  });

  it("marks incorrect and reveals the back when they didn't know it", () => {
    const feedback = flashcardRenderer.grade(exercise, "didnt_know");
    expect(feedback.correct).toBe(false);
    expect(feedback.message).toContain(exercise.back);
  });

  it("returns the hint", () => {
    expect(flashcardRenderer.getHint(exercise)).toBe(exercise.hint);
  });
});
