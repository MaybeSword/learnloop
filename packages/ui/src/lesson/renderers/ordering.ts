import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../types.js";

type OrderingExercise = Extract<Exercise, { type: "ordering" }>;

/** Item ids in the order the learner placed them. */
export type OrderingAnswer = string[];

export const orderingRenderer: Renderer<OrderingExercise, OrderingAnswer> = {
  type: "ordering",
  grade(exercise, answer) {
    const correct =
      answer.length === exercise.correctOrder.length &&
      answer.every((id, i) => id === exercise.correctOrder[i]);
    const feedback: Feedback = {
      correct,
      message: correct ? "Correct!" : "That's not the right order yet.",
    };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
