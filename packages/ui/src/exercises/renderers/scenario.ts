import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../../lesson/types.js";

type ScenarioExercise = Extract<Exercise, { type: "scenario" }>;

/** The selected choice's `id`. */
export type ScenarioAnswer = string;

export const scenarioRenderer: Renderer<ScenarioExercise, ScenarioAnswer> = {
  type: "scenario",
  grade(exercise, answer) {
    const selected = exercise.choices.find((choice) => choice.id === answer);
    const correct = answer === exercise.correctChoiceId;

    let message: string;
    if (correct) {
      message = selected ? `Correct! ${selected.outcome}` : "Correct!";
    } else if (selected) {
      message = `Not the best choice. ${selected.outcome}`;
    } else {
      message = "Not quite — choose one of the available options.";
    }

    const feedback: Feedback = { correct, message };
    if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
    return feedback;
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
