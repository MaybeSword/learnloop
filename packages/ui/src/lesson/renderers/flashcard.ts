import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../types.js";

type FlashcardExercise = Extract<Exercise, { type: "flashcard" }>;

/** Flashcards are self-graded: did the learner recall the `back` before flipping? */
export type FlashcardAnswer = "knew" | "didnt_know";

export const flashcardRenderer: Renderer<FlashcardExercise, FlashcardAnswer> = {
  type: "flashcard",
  grade(exercise, answer) {
    const correct = answer === "knew";
    const feedback: Feedback = {
      correct,
      message: correct ? "Nice — you knew it." : `The answer was: ${exercise.back}`,
    };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
