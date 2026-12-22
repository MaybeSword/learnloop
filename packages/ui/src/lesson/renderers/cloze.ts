import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../types.js";

type ClozeExercise = Extract<Exercise, { type: "cloze" }>;

/** Blank `id` -> the learner's text for that blank. */
export type ClozeAnswer = Record<string, string>;

function blankIsCorrect(submitted: string | undefined, answers: readonly string[]): boolean {
  if (submitted === undefined) return false;
  const normalized = submitted.trim().toLowerCase();
  return answers.some((a) => a.trim().toLowerCase() === normalized);
}

export const clozeRenderer: Renderer<ClozeExercise, ClozeAnswer> = {
  type: "cloze",
  grade(exercise, answer) {
    const allCorrect = exercise.blanks.every((blank) =>
      blankIsCorrect(answer[blank.id], blank.answers),
    );
    const feedback: Feedback = {
      correct: allCorrect,
      message: allCorrect ? "Correct!" : "One or more blanks aren't right yet.",
    };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
