import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../../lesson/types.js";

type CaseStudyExercise = Extract<Exercise, { type: "case_study" }>;

/** Question `id` -> the learner's answer text for that question. */
export type CaseStudyAnswer = Record<string, string>;

function normalize(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function questionIsCorrect(submitted: string | undefined, acceptedAnswers: readonly string[]): boolean {
  if (submitted === undefined) return false;
  const normalized = normalize(submitted);
  return acceptedAnswers.some((accepted) => normalize(accepted) === normalized);
}

export const caseStudyRenderer: Renderer<CaseStudyExercise, CaseStudyAnswer> = {
  type: "case_study",
  grade(exercise, answer) {
    const total = exercise.questions.length;
    let correctCount = 0;

    for (const question of exercise.questions) {
      if (questionIsCorrect(answer[question.id], question.acceptedAnswers)) {
        correctCount += 1;
      }
    }

    const correct = correctCount === total;
    let message: string;
    if (correct) {
      message = "Correct!";
    } else if (correctCount > 0) {
      message = `${correctCount} of ${total} questions answered correctly — review the remaining questions.`;
    } else {
      message = "Not quite — review the case context and try again.";
    }

    const feedback: Feedback = { correct, message };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
