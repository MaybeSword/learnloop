import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../types.js";

type McqExercise = Extract<Exercise, { type: "mcq" }>;

/** The selected option's `id`. */
export type McqAnswer = string;

export const mcqRenderer: Renderer<McqExercise, McqAnswer> = {
  type: "mcq",
  grade(exercise, answer) {
    const correct = answer === exercise.correctOptionId;
    const feedback: Feedback = {
      correct,
      message: correct ? "Correct!" : "Not quite — try again.",
    };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
