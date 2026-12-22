import type { Exercise } from "@learnloop/schema";

/**
 * Local stand-in for the renderer interface `packages/ui/lesson` will export
 * from branch w2/w2-lesson-engine. Once that branch lands on main, swap the
 * screen in app/lesson/[lessonId].tsx to import the real MCQ/true-false/etc.
 * renderers and delete this file; the shape below is kept deliberately small
 * so that swap only touches the screen, not the state layer.
 */
export interface ExerciseRendererProps {
  exercise: Exercise;
  onAnswer: (correct: boolean) => void;
}

export type ExerciseRenderer = (props: ExerciseRendererProps) => unknown;

/** True if an exercise type has a renderer in this stub (mcq, true_false only). */
export function isStubSupported(exercise: Exercise): boolean {
  return exercise.type === "mcq" || exercise.type === "true_false";
}
