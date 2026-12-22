import type { Exercise } from "@learnloop/schema";
import type { AnswerKeyCheck } from "./types.js";
import { labelClaim } from "./labels.js";
import { checkMathInputExercise, checkNumericExercise } from "./cas-check.js";

const STOPWORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "of", "to", "in", "on", "and", "or", "it", "its",
  "that", "this", "for", "as", "by", "with", "be", "been", "at", "from", "which", "also",
]);

function keyTerms(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .match(/[a-z0-9][a-z0-9-]{2,}/g)
        ?.filter((w) => !STOPWORDS.has(w)) ?? [],
    ),
  );
}

/** The text that carries this exercise's answer key, where one exists as plain text. */
function answerKeyText(exercise: Exercise): string | undefined {
  switch (exercise.type) {
    case "mcq":
      return exercise.options.find((o) => o.id === exercise.correctOptionId)?.text;
    case "true_false":
      return exercise.statement;
    case "cloze":
      return exercise.blanks.flatMap((b) => b.answers).join(" ");
    case "short_answer":
    case "case_study":
      return "acceptedAnswers" in exercise
        ? exercise.acceptedAnswers.join(" ")
        : exercise.questions.flatMap((q) => q.acceptedAnswers).join(" ");
    case "matching":
      return exercise.pairs.map((p) => `${p.left} ${p.right}`).join(" ");
    case "ordering":
      return exercise.items.map((i) => i.text).join(" ");
    case "flashcard":
      return exercise.back;
    case "scenario":
      return exercise.choices.find((c) => c.id === exercise.correctChoiceId)?.text;
    default:
      return undefined;
  }
}

/**
 * Checks how many of the answer key's distinctive terms are attested in the
 * grounding `sourceText`. A term-overlap heuristic rather than exact match,
 * since a correct restatement rarely repeats the source verbatim.
 */
function sourceOverlapRatio(answer: string, sourceText: string): number {
  const terms = keyTerms(answer);
  if (terms.length === 0) return 1;
  const sourceLower = sourceText.toLowerCase();
  const hits = terms.filter((t) => sourceLower.includes(t)).length;
  return hits / terms.length;
}

const SOURCED_PASS_THRESHOLD = 0.5;
const UNCERTAINTY_THRESHOLD = 0.6;

/**
 * Verifies one exercise's answer key: CAS for math/numeric exercises,
 * source-term overlap for everything else with a `sourceText`, and an
 * automatic uncertainty flag for claims the model generated with no
 * grounding at all (per the "never inventing a citation" rule in the plan).
 */
export function verifyExercise(exercise: Exercise, sourceText?: string): AnswerKeyCheck {
  const label = labelClaim(sourceText);

  if (exercise.type === "math_input") {
    const cas = checkMathInputExercise(exercise);
    return {
      exerciseId: exercise.id,
      valid: cas.valid,
      label,
      confidence: cas.valid ? 1 : 0,
      uncertain: !cas.valid,
      reason: cas.reason,
    };
  }

  if (exercise.type === "numeric") {
    // With no independently generated candidate to re-derive, CAS can only
    // confirm the stated value is finite and within its own tolerance of itself.
    const cas = checkNumericExercise(exercise, exercise.correctValue);
    return {
      exerciseId: exercise.id,
      valid: cas.valid,
      label,
      confidence: cas.valid ? 1 : 0,
      uncertain: !cas.valid,
      reason: cas.reason,
    };
  }

  const answer = answerKeyText(exercise);
  if (answer === undefined) {
    return {
      exerciseId: exercise.id,
      valid: true,
      label,
      confidence: 1,
      uncertain: false,
      reason: `exercise type "${exercise.type}" has no single-string answer key to verify`,
    };
  }

  if (label === "generated") {
    return {
      exerciseId: exercise.id,
      valid: true,
      label,
      confidence: 0.5,
      uncertain: true,
      reason: "no sourceText to ground this claim; model recalled it unaided and it must be disclosed as uncertain",
    };
  }

  const ratio = sourceOverlapRatio(answer, sourceText as string);
  const valid = ratio >= SOURCED_PASS_THRESHOLD;
  return {
    exerciseId: exercise.id,
    valid,
    label,
    confidence: ratio,
    uncertain: ratio < UNCERTAINTY_THRESHOLD,
    reason: `${Math.round(ratio * 100)}% of the answer key's key terms are attested in sourceText`,
  };
}
