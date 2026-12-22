import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../types.js";

type ShortAnswerExercise = Extract<Exercise, { type: "short_answer" }>;

export type ShortAnswerAnswer = string;

export const shortAnswerRenderer: Renderer<ShortAnswerExercise, ShortAnswerAnswer> = {
  type: "short_answer",
  grade(exercise, answer) {
    const normalize = (s: string) => (exercise.caseSensitive ? s.trim() : s.trim().toLowerCase());
    const submitted = normalize(answer);
    const correct = exercise.acceptedAnswers.some((a) => normalize(a) === submitted);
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
