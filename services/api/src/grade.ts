import type { Exercise } from "@learnloop/schema";

export function grade(e: Exercise, a: unknown): boolean | undefined {
  const match = (value: unknown, expected: string, sensitive = false) =>
    typeof value === "string" &&
    (sensitive
      ? value.trim() === expected.trim()
      : value.trim().toLowerCase() === expected.trim().toLowerCase());
  const field = (id: string) =>
    a && typeof a === "object" && Object.hasOwn(a, id)
      ? (a as Record<string, unknown>)[id]
      : undefined;
  switch (e.type) {
    case "mcq":
      return a === e.correctOptionId;
    case "true_false":
      return a === e.correctAnswer;
    case "scenario":
      return a === e.correctChoiceId;
    case "numeric":
      return typeof a === "number" && Math.abs(a - e.correctValue) <= e.tolerance;
    case "math_input":
      return (
        match(a, e.expectedExpression, true) ||
        ((typeof a === "number" || (typeof a === "string" && a.trim() !== "")) &&
          Math.abs(Number(a) - Number(e.expectedExpression)) <= e.tolerance)
      );
    case "short_answer":
      return e.acceptedAnswers.some((x) => match(a, x, e.caseSensitive));
    case "ordering":
      return (
        Array.isArray(a) &&
        a.length === e.correctOrder.length &&
        e.correctOrder.every((x, i) => a[i] === x)
      );
    case "matching":
      return e.pairs.every((x) => match(field(x.id), x.right));
    case "cloze":
      return e.blanks.every((x) => x.answers.some((y) => match(field(x.id), y)));
    case "diagram":
      return e.labels.every((x) => match(field(x.id), x.answer));
    case "case_study":
      return e.questions.every((x) => x.acceptedAnswers.some((y) => match(field(x.id), y)));
    case "flashcard":
      return a === true || match(a, e.back);
    case "free_text":
      return typeof a === "string" && a.trim().length >= e.minLength;
    case "code_completion":
      return undefined;
  }
}
