import type { Exercise } from "@learnloop/schema";

export interface GradeResult {
  /** False when the exercise is ungraded reflection or not yet interactive on web. */
  graded: boolean;
  /** True only when `graded` is true and the learner's response is correct. */
  correct: boolean;
  /** Short, calm feedback copy. */
  message: string;
  /** Included only when the exercise defines an explanation. */
  explanation?: string;
}

export type ExerciseAnswer =
  | { type: "mcq"; optionId: string }
  | { type: "true_false"; value: boolean }
  | { type: "cloze"; values: Record<string, string> }
  | { type: "matching"; mapping: Record<string, string> }
  | { type: "ordering"; order: string[] }
  | { type: "short_answer"; text: string }
  | { type: "flashcard"; recalled: boolean }
  | { type: "numeric"; value: string }
  | { type: "scenario"; choiceId: string }
  | { type: "case_study"; answers: Record<string, string> }
  | { type: "free_text"; text: string };

function normalize(value: string, caseSensitive = false): string {
  const trimmed = value.trim().replace(/\s+/g, " ");
  return caseSensitive ? trimmed : trimmed.toLowerCase();
}

function withExplanation(
  exercise: Exercise,
  base: Omit<GradeResult, "explanation">,
): GradeResult {
  if (exercise.explanation !== undefined) {
    return { ...base, explanation: exercise.explanation };
  }
  return base;
}

export function isUnsupportedInteractiveType(type: Exercise["type"]): boolean {
  return type === "diagram" || type === "math_input" || type === "code_completion";
}

/**
 * Exhaustively grades an exercise response for the static web companion.
 * Ungraded reflections (`free_text`) and types requiring external runners
 * (`diagram`, `math_input`, `code_completion`) are never auto-credited.
 */
export function gradeExercise(exercise: Exercise, answer: ExerciseAnswer): GradeResult {
  switch (exercise.type) {
    case "mcq": {
      if (answer.type !== "mcq") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Select one option before checking.",
        });
      }
      const correct = answer.optionId === exercise.correctOptionId;
      return withExplanation(exercise, {
        graded: true,
        correct,
        message: correct ? "Solid match." : "Not quite — inspect the options and try again.",
      });
    }

    case "true_false": {
      if (answer.type !== "true_false") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Choose True or False before checking.",
        });
      }
      const correct = answer.value === exercise.correctAnswer;
      return withExplanation(exercise, {
        graded: true,
        correct,
        message: correct ? "That checks out." : "Not quite — re-read the statement carefully.",
      });
    }

    case "cloze": {
      if (answer.type !== "cloze") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Fill in every blank before checking.",
        });
      }
      const allCorrect = exercise.blanks.every((blank) => {
        const provided = normalize(answer.values[blank.id] ?? "");
        return blank.answers.some((accepted) => normalize(accepted) === provided);
      });
      return withExplanation(exercise, {
        graded: true,
        correct: allCorrect,
        message: allCorrect
          ? "Every blank matches."
          : "One or more blanks do not match yet. Check the wording and try again.",
      });
    }

    case "matching": {
      if (answer.type !== "matching") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Pair each item before checking.",
        });
      }
      const allCorrect = exercise.pairs.every(
        (pair) => (answer.mapping[pair.id] ?? "") === pair.right,
      );
      return withExplanation(exercise, {
        graded: true,
        correct: allCorrect,
        message: allCorrect
          ? "All pairs line up cleanly."
          : "At least one pair is swapped. Review each connection.",
      });
    }

    case "ordering": {
      if (answer.type !== "ordering") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Arrange all items before checking.",
        });
      }
      const sameLength = answer.order.length === exercise.correctOrder.length;
      const allCorrect =
        sameLength && exercise.correctOrder.every((id, index) => answer.order[index] === id);
      return withExplanation(exercise, {
        graded: true,
        correct: allCorrect,
        message: allCorrect
          ? "Exact sequence."
          : "The order is off in at least one step. Try adjusting the sequence.",
      });
    }

    case "short_answer": {
      if (answer.type !== "short_answer") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Enter a short response before checking.",
        });
      }
      const provided = normalize(answer.text, exercise.caseSensitive);
      const correct = exercise.acceptedAnswers.some(
        (accepted) => normalize(accepted, exercise.caseSensitive) === provided,
      );
      return withExplanation(exercise, {
        graded: true,
        correct,
        message: correct ? "Exact recall." : "Close — compare your phrasing with the core term.",
      });
    }

    case "flashcard": {
      if (answer.type !== "flashcard") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Flip the card and choose whether you recalled it.",
        });
      }
      return withExplanation(exercise, {
        graded: true,
        correct: answer.recalled,
        message: answer.recalled
          ? "Marked as recalled."
          : "Marked for another look — revisit this card later.",
      });
    }

    case "numeric": {
      if (answer.type !== "numeric") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Enter a number before checking.",
        });
      }
      const raw = answer.value.trim();
      const parsed = raw.length > 0 ? Number(raw) : Number.NaN;
      if (!Number.isFinite(parsed)) {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Enter a valid number before checking.",
        });
      }
      const correct = Math.abs(parsed - exercise.correctValue) <= exercise.tolerance;
      return withExplanation(exercise, {
        graded: true,
        correct,
        message: correct
          ? "Number checks out."
          : `Not quite — expected ${exercise.correctValue}${exercise.unit ? ` ${exercise.unit}` : ""}.`,
      });
    }

    case "scenario": {
      if (answer.type !== "scenario") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Choose a response to see the outcome.",
        });
      }
      const chosen = exercise.choices.find((choice) => choice.id === answer.choiceId);
      const correct = answer.choiceId === exercise.correctChoiceId;
      const message = chosen
        ? `${correct ? "Strong choice." : "Less effective choice."} ${chosen.outcome}`
        : "Choose one option before checking.";
      return withExplanation(exercise, {
        graded: true,
        correct,
        message,
      });
    }

    case "case_study": {
      if (answer.type !== "case_study") {
        return withExplanation(exercise, {
          graded: true,
          correct: false,
          message: "Answer every question in the case study before checking.",
        });
      }
      const allCorrect = exercise.questions.every((question) => {
        const provided = normalize(answer.answers[question.id] ?? "");
        return question.acceptedAnswers.some((accepted) => normalize(accepted) === provided);
      });
      return withExplanation(exercise, {
        graded: true,
        correct: allCorrect,
        message: allCorrect
          ? "All case study answers match."
          : "Re-read the case context and check each question's key term.",
      });
    }

    case "free_text": {
      const length = answer.type === "free_text" ? answer.text.trim().length : 0;
      const meetsLength = length >= exercise.minLength;
      return withExplanation(exercise, {
        graded: false,
        correct: false,
        message: meetsLength
          ? "Reflection saved locally in this session (ungraded)."
          : `Write at least ${exercise.minLength} characters to complete this optional reflection.`,
      });
    }

    case "diagram":
    case "math_input":
    case "code_completion":
      return withExplanation(exercise, {
        graded: false,
        correct: false,
        message:
          "This exercise type is shown as a read-only preview in the static web companion and is not auto-credited.",
      });

    default: {
      const exhaustive: never = exercise;
      throw new Error(`Unhandled exercise type: ${String(exhaustive)}`);
    }
  }
}

export interface ClozeSegment {
  kind: "text" | "blank";
  value: string;
}

/** Splits cloze text containing `{{blankId}}` tokens into renderable segments. */
export function parseClozeSegments(text: string): ClozeSegment[] {
  const segments: ClozeSegment[] = [];
  const pattern = /\{\{([a-zA-Z0-9_-]+)\}\}/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({ kind: "text", value: text.slice(lastIndex, match.index) });
    }
    const blankId = match[1];
    if (blankId) {
      segments.push({ kind: "blank", value: blankId });
    }
    lastIndex = match.index + match[0].length;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    segments.push({ kind: "text", value: text.slice(lastIndex) });
  }

  return segments;
}

export interface TestScoreSummary {
  correctCount: number;
  totalCount: number;
  score: number;
}

/**
 * Computes the score for a lesson's `test` section.
 * Only `free_text` reflections are excluded from the denominator; unanswered or
 * unsupported interactive items count against the score (never auto-credited).
 */
export function computeTestScore(
  testExercises: readonly Exercise[],
  results: Record<string, GradeResult | undefined>,
): TestScoreSummary {
  const scored = testExercises.filter((exercise) => exercise.type !== "free_text");
  if (scored.length === 0) {
    return { correctCount: 0, totalCount: 0, score: 1 };
  }
  const correctCount = scored.filter((exercise) => {
    const result = results[exercise.id];
    return result !== undefined && result.graded && result.correct;
  }).length;
  return {
    correctCount,
    totalCount: scored.length,
    score: correctCount / scored.length,
  };
}
