import type { Exercise } from "@learnloop/schema";
import type { Feedback, Renderer } from "../../lesson/types.js";

type CodeCompletionExercise = Extract<Exercise, { type: "code_completion" }>;

export interface CodeTestResult {
  id: string;
  passed: boolean;
  error?: string;
}

/**
 * The learner's submitted code string, or a structured submission containing
 * sandboxed test results produced by the host runtime.
 */
export type CodeCompletionAnswer =
  | string
  | {
      code: string;
      testResults?: readonly CodeTestResult[];
    };

export const codeCompletionRenderer: Renderer<CodeCompletionExercise, CodeCompletionAnswer> = {
  type: "code_completion",
  grade(exercise, answer) {
    const code = typeof answer === "string" ? answer : answer.code;
    const testResults = typeof answer === "string" ? undefined : answer.testResults;

    const withExplanation = (feedback: Feedback): Feedback => {
      if (exercise.explanation !== undefined) feedback.explanation = exercise.explanation;
      return feedback;
    };

    if (code.trim().length === 0) {
      return withExplanation({
        correct: false,
        message: "Please write your solution before submitting.",
      });
    }

    if (code.trim() === exercise.starterCode.trim()) {
      return withExplanation({
        correct: false,
        message: "Complete the starter code before submitting.",
      });
    }

    if (testResults === undefined) {
      const count = exercise.tests.length;
      return withExplanation({
        correct: false,
        message: `Code received, but automated grading requires a test sandbox to run the ${count} ${count === 1 ? "test" : "tests"}.`,
      });
    }

    const byId = new Map<string, CodeTestResult>();
    for (const result of testResults) {
      byId.set(result.id, result);
    }

    const total = exercise.tests.length;
    let passedCount = 0;
    let firstFailure: { id: string; error?: string } | undefined;

    for (const test of exercise.tests) {
      const result = byId.get(test.id);
      if (result?.passed === true) {
        passedCount += 1;
      } else if (firstFailure === undefined) {
        firstFailure =
          result?.error !== undefined ? { id: test.id, error: result.error } : { id: test.id };
      }
    }

    if (passedCount === total) {
      return withExplanation({
        correct: true,
        message: `Correct! All ${total} ${total === 1 ? "test" : "tests"} passed.`,
      });
    }

    const detail =
      firstFailure === undefined
        ? ""
        : firstFailure.error !== undefined
          ? ` First failure (${firstFailure.id}): ${firstFailure.error}`
          : ` First failing test: ${firstFailure.id}.`;

    return withExplanation({
      correct: false,
      message: `${passedCount} of ${total} tests passed.${detail}`,
    });
  },
  getHint(exercise) {
    return exercise.hint;
  },
};
