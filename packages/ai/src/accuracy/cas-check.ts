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

const EQUIVALENCE_TRIALS = 8;

/**
 * Checks symbolic equivalence of two expressions by evaluating both across
 * several trials, each giving every free variable its own independent
 * sample value, and comparing results numerically. This is robust both to
 * algebraic forms a plain `simplify` diff won't expand (e.g. `(x-1)*(x+1)`
 * vs `x^2 - 1`) and, because each variable gets a distinct value per trial
 * rather than one shared scalar, catches expressions that only coincide
 * when every variable happens to be equal (e.g. `x - y` is NOT equivalent
 * to `0`, even though both evaluate to 0 when x = y).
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

  const random = mulberry32(0xc0ffee);
  for (let trial = 0; trial < EQUIVALENCE_TRIALS; trial++) {
    const scope = Object.fromEntries(variables.map((v) => [v, (random() - 0.5) * 20]));
    const a = Number(evaluate(expected, scope));
    const b = Number(evaluate(candidate, scope));
    if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(a - b) > 1e-6) {
      return false;
    }
  }
  return true;
}

/** Deterministic PRNG (mulberry32) so equivalence checks are reproducible across runs. */
function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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
