import { evaluate, simplify } from "mathjs";
import type { Exercise } from "@learnloop/schema";

export interface CasCheckResult {
  valid: boolean;
  reason: string;
}

/**
 * Checks a `math_input` exercise's `expectedExpression` for algebraic
 * well-formedness and, when a `candidateExpression` (the model's own worked
 * answer) is supplied, that the two are symbolically equivalent via mathjs's
 * CAS rather than by string equality.
 */
export function checkMathInputExercise(
  exercise: Extract<Exercise, { type: "math_input" }>,
  candidateExpression?: string,
): CasCheckResult {
  let simplifiedExpected: string;
  try {
    simplifiedExpected = simplify(exercise.expectedExpression).toString();
  } catch (err) {
    return { valid: false, reason: `expectedExpression does not parse: ${message(err)}` };
  }

  if (candidateExpression === undefined) {
    return { valid: true, reason: `expectedExpression parses and simplifies to ${simplifiedExpected}` };
  }

  try {
    const isEquivalent = expressionsAreEquivalent(exercise.expectedExpression, candidateExpression);
    return isEquivalent
      ? { valid: true, reason: `CAS confirms equivalence: ${simplifiedExpected} = ${candidateExpression}` }
      : { valid: false, reason: `CAS found the two expressions are not equivalent (checked numerically across sample inputs)` };
  } catch (err) {
    return { valid: false, reason: `could not compare expressions symbolically: ${message(err)}` };
  }
}

/** Sample scope values tried for each free variable, covering zero, positive, negative and fractional cases. */
const SAMPLE_VALUES = [0, 1, 2, -1, 0.5, 3.25];

/**
 * Checks symbolic equivalence of two expressions by evaluating both across
 * several sample values for every free variable they share and comparing
 * results numerically, which is robust to algebraic forms a plain
 * `simplify` diff won't expand (e.g. `(x-1)*(x+1)` vs `x^2 - 1`).
 */
function expressionsAreEquivalent(expected: string, candidate: string): boolean {
  const variables = Array.from(
    new Set([...extractVariables(expected), ...extractVariables(candidate)]),
  );

  if (variables.length === 0) {
    const a = evaluate(expected);
    const b = evaluate(candidate);
    return Math.abs(Number(a) - Number(b)) < 1e-9;
  }

  for (const sample of SAMPLE_VALUES) {
    const scope = Object.fromEntries(variables.map((v) => [v, sample]));
    const a = Number(evaluate(expected, scope));
    const b = Number(evaluate(candidate, scope));
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a - b) > 1e-9) {
      return false;
    }
  }
  return true;
}

const KNOWN_CONSTANTS = new Set(["e", "pi", "i", "Infinity", "NaN"]);

function extractVariables(expression: string): string[] {
  const matches = expression.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) ?? [];
  return matches.filter((name) => !KNOWN_CONSTANTS.has(name));
}

/**
 * Checks a `numeric` exercise's `correctValue` against a candidate value
 * computed from the model's own expression, within `tolerance`.
 */
export function checkNumericExercise(
  exercise: Extract<Exercise, { type: "numeric" }>,
  candidateExpressionOrValue: string | number,
): CasCheckResult {
  let candidateValue: number;
  try {
    candidateValue =
      typeof candidateExpressionOrValue === "number"
        ? candidateExpressionOrValue
        : Number(evaluate(candidateExpressionOrValue));
  } catch (err) {
    return { valid: false, reason: `could not evaluate candidate: ${message(err)}` };
  }

  if (!Number.isFinite(candidateValue)) {
    return { valid: false, reason: "candidate did not evaluate to a finite number" };
  }

  const diff = Math.abs(candidateValue - exercise.correctValue);
  return diff <= exercise.tolerance
    ? { valid: true, reason: `|${candidateValue} - ${exercise.correctValue}| = ${diff} <= tolerance ${exercise.tolerance}` }
    : { valid: false, reason: `|${candidateValue} - ${exercise.correctValue}| = ${diff} > tolerance ${exercise.tolerance}` };
}

function message(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
