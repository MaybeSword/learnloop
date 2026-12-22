import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../types.js";

type TrueFalseExercise = Extract<Exercise, { type: "true_false" }>;

export type TrueFalseAnswer = boolean;

export const trueFalseRenderer: Renderer<TrueFalseExercise, TrueFalseAnswer> = {
  type: "true_false",
  grade(exercise, answer) {
    const correct = answer === exercise.correctAnswer;
    const feedback: Feedback = {
      correct,
      message: correct
        ? "Correct!"
        : `Not quite — this statement is ${exercise.correctAnswer ? "true" : "false"}.`,
    };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
