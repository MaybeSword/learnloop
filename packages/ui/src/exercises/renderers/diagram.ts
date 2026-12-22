import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../../lesson/types.js";

type DiagramExercise = Extract<Exercise, { type: "diagram" }>;

/** Label `id` -> the learner's text for that target pin on the diagram. */
export type DiagramAnswer = Record<string, string>;

function normalize(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export const diagramRenderer: Renderer<DiagramExercise, DiagramAnswer> = {
  type: "diagram",
  grade(exercise, answer) {
    const total = exercise.labels.length;
    let correctCount = 0;

    for (const label of exercise.labels) {
      const submitted = answer[label.id];
      if (submitted !== undefined && normalize(submitted) === normalize(label.answer)) {
        correctCount += 1;
      }
    }

    const correct = correctCount === total;
    let message: string;
    if (correct) {
      message = "Correct!";
    } else if (correctCount > 0) {
      message = `${correctCount} of ${total} labels correct — check the remaining labels.`;
    } else {
      message = "Not quite — check your labels and try again.";
    }

    const feedback: Feedback = { correct, message };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
