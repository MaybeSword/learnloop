import { describe, expect, it } from "vitest";
import type { Exercise } from "@learnloop/schema";
import { verifyExercise } from "../src/accuracy/answer-key-verifier.js";
import { checkMathInputExercise, checkNumericExercise } from "../src/accuracy/cas-check.js";
import { labelClaim } from "../src/accuracy/labels.js";

const sourceText =
  "Photosynthesis converts carbon dioxide and water into glucose and oxygen using sunlight energy, mainly in chloroplasts.";

describe("labelClaim", () => {
  it("labels a claim sourced when grounding text is present", () => {
    expect(labelClaim(sourceText)).toBe("sourced");
  });

  it("labels a claim generated when there is no grounding text", () => {
    expect(labelClaim(undefined)).toBe("generated");
    expect(labelClaim("   ")).toBe("generated");
  });
});

describe("verifyExercise: answer-key verification against sourceText", () => {
  const mcq: Exercise = {
    id: "ex-1",
    type: "mcq",
    prompt: "What does photosynthesis produce?",
    options: [
      { id: "a", text: "Glucose and oxygen" },
      { id: "b", text: "Nitrogen and salt" },
    ],
    correctOptionId: "a",
  };

  it("passes a sourced claim whose answer key is attested in the source", () => {
    const result = verifyExercise(mcq, sourceText);
    expect(result.label).toBe("sourced");
    expect(result.valid).toBe(true);
    expect(result.uncertain).toBe(false);
  });

  it("fails a sourced claim whose answer key is not attested in the source", () => {
    const wrong: Exercise = {
      ...mcq,
      options: [
        { id: "a", text: "Molten iron and plasma" },
        { id: "b", text: "Nitrogen and salt" },
      ],
    };
    const result = verifyExercise(wrong, sourceText);
    expect(result.valid).toBe(false);
    expect(result.uncertain).toBe(true);
  });

  it("flags a generated claim (no sourceText) as uncertain even when 'valid'", () => {
    const result = verifyExercise(mcq, undefined);
    expect(result.label).toBe("generated");
    expect(result.uncertain).toBe(true);
  });
});

describe("verifyExercise: CAS math checking", () => {
  it("validates a well-formed math_input expectedExpression", () => {
    const exercise: Exercise = {
      id: "ex-math",
      type: "math_input",
      prompt: "Simplify 2x + 2x",
      expectedExpression: "2x + 2x",
      tolerance: 0,
    };
    const result = verifyExercise(exercise);
    expect(result.valid).toBe(true);
  });

  it("flags an unparseable math_input expectedExpression", () => {
    const exercise: Exercise = {
      id: "ex-math-bad",
      type: "math_input",
      prompt: "Broken",
      expectedExpression: "2x + (",
      tolerance: 0,
    };
    const result = verifyExercise(exercise);
    expect(result.valid).toBe(false);
    expect(result.uncertain).toBe(true);
  });

  it("confirms symbolic equivalence between two algebraically equal expressions", () => {
    const exercise: Exercise = {
      id: "ex-math-equiv",
      type: "math_input",
      prompt: "Simplify",
      expectedExpression: "2 * (x + 1)",
      tolerance: 0,
    };
    expect(checkMathInputExercise(exercise, "2x + 2").valid).toBe(true);
    expect(checkMathInputExercise(exercise, "2x + 3").valid).toBe(false);
  });

  it("rejects expressions that only coincide when every variable happens to be equal", () => {
    // x - y evaluates to 0 whenever x = y, but it is not the constant 0: a
    // checker that gives every variable the same sample value would wrongly
    // call these equivalent.
    const exercise: Exercise = {
      id: "ex-math-independent-vars",
      type: "math_input",
      prompt: "x - y",
      expectedExpression: "x - y",
      tolerance: 0,
    };
    expect(checkMathInputExercise(exercise, "0").valid).toBe(false);
  });

  it("checks a numeric exercise within tolerance", () => {
    const exercise: Exercise = {
      id: "ex-num",
      type: "numeric",
      prompt: "What is 6 * 7?",
      correctValue: 42,
      tolerance: 0.01,
    };
    expect(checkNumericExercise(exercise, "6 * 7").valid).toBe(true);
    expect(checkNumericExercise(exercise, 41).valid).toBe(false);
  });
});
