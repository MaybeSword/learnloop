import type { Exercise } from "@learnloop/schema";

/**
 * A renderer is framework-agnostic: it grades a learner's answer against an
 * exercise and produces feedback. A host (web/native) owns presenting the
 * exercise's own fields (prompt, options, etc.) and this feedback.
 */
export interface Feedback {
  correct: boolean;
  /** Human-readable message to show the learner, e.g. "Correct!" or "Not quite." */
  message: string;
  /** The exercise's `explanation`, when the exercise provides one. */
  explanation?: string;
}

export interface Renderer<E extends Exercise, Answer> {
  type: E["type"];
  /** Grade `answer` against `exercise` and build the feedback to show. */
  grade(exercise: E, answer: Answer): Feedback;
  /** The hint to show, if the exercise has one. */
  getHint(exercise: E): string | undefined;
}
