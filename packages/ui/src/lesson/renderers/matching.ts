import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../types.js";

type MatchingExercise = Extract<Exercise, { type: "matching" }>;

/** Pair `id` -> the `right` text the learner matched to its `left` item. */
export type MatchingAnswer = Record<string, string>;

export const matchingRenderer: Renderer<MatchingExercise, MatchingAnswer> = {
  type: "matching",
  grade(exercise, answer) {
    const allCorrect = exercise.pairs.every((pair) => answer[pair.id] === pair.right);
    const feedback: Feedback = {
      correct: allCorrect,
      message: allCorrect ? "Correct!" : "Some pairs aren't matched correctly yet.",
    };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
