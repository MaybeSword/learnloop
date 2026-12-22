import { describe, expect, it } from "vitest";
import { mathInputRenderer } from "./mathInput.js";

const linearExercise = {
  id: "ex-math-1",
  type: "math_input" as const,
  prompt: "Simplify 2x + 2x.",
  expectedExpression: "4x",
  tolerance: 0,
  hint: "Combine like terms.",
  explanation: "2x + 2x = (2 + 2)x = 4x.",
};

const quadraticExercise = {
  id: "ex-math-2",
  type: "math_input" as const,
  prompt: "Expand (x + 1)^2.",
  expectedExpression: "x^2 + 2x + 1",
  tolerance: 0,
};

const toleranceExercise = {
  id: "ex-math-3",
  type: "math_input" as const,
  prompt: "Approximate pi to two decimal places.",
  expectedExpression: "pi",
  tolerance: 0.01,
};

describe("mathInputRenderer", () => {
  it("has the math_input type", () => {
    expect(mathInputRenderer.type).toBe("math_input");
  });

  it("accepts algebraically equivalent expressions", () => {
    expect(mathInputRenderer.grade(linearExercise, "4x").correct).toBe(true);
    expect(mathInputRenderer.grade(linearExercise, "2x + 2x").correct).toBe(true);
    expect(mathInputRenderer.grade(linearExercise, "x * 4").correct).toBe(true);

    const feedback = mathInputRenderer.grade(linearExercise, "2(2x)");
    expect(feedback.correct).toBe(true);
    expect(feedback.message).toMatch(/correct/i);
    expect(feedback.explanation).toBe(linearExercise.explanation);
  });

  it("handles exponents, unary minus, implicit multiplication, and functions", () => {
    expect(mathInputRenderer.grade(quadraticExercise, "(x + 1)(x + 1)").correct).toBe(true);
    expect(mathInputRenderer.grade(quadraticExercise, "x**2 + 1 + 2*x").correct).toBe(true);

    const negExercise = {
      id: "ex-math-neg",
      type: "math_input" as const,
      prompt: "Negate x squared.",
      expectedExpression: "-x^2",
      tolerance: 0,
    };
    expect(mathInputRenderer.grade(negExercise, "-(x^2)").correct).toBe(true);
    expect(mathInputRenderer.grade(negExercise, "(-x)^2").correct).toBe(false);

    const trigExercise = {
      id: "ex-math-trig",
      type: "math_input" as const,
      prompt: "Simplify sin(x)^2 + cos(x)^2.",
      expectedExpression: "1",
      tolerance: 0,
    };
    expect(mathInputRenderer.grade(trigExercise, "sin(x)^2 + cos(x)^2").correct).toBe(true);
  });

  it("supports unicode math operators and multi-variable equivalence", () => {
    const multiVar = {
      id: "ex-math-mv",
      type: "math_input" as const,
      prompt: "Multiply x and y by 2.",
      expectedExpression: "2xy",
      tolerance: 0,
    };
    expect(mathInputRenderer.grade(multiVar, "2 × y × x").correct).toBe(true);
    expect(mathInputRenderer.grade(linearExercise, "4y").correct).toBe(false);
  });

  it("respects numeric tolerance", () => {
    expect(mathInputRenderer.grade(toleranceExercise, "3.14").correct).toBe(true);
    expect(mathInputRenderer.grade(toleranceExercise, "3.1").correct).toBe(false);
    expect(mathInputRenderer.grade(toleranceExercise, "π").correct).toBe(true);
  });

  it("rejects inequivalent, empty, and malformed expressions", () => {
    expect(mathInputRenderer.grade(linearExercise, "5x").correct).toBe(false);
    expect(mathInputRenderer.grade(linearExercise, "   ").correct).toBe(false);
    const badSyntax = mathInputRenderer.grade(linearExercise, "4x + (");
    expect(badSyntax.correct).toBe(false);
    expect(badSyntax.message).toMatch(/parse|syntax/i);
  });

  it("rejects submissions that are non-finite where the expected expression is finite", () => {
    const identityExercise = {
      id: "ex-math-identity",
      type: "math_input" as const,
      prompt: "Enter x.",
      expectedExpression: "x",
      tolerance: 0,
    };
    expect(mathInputRenderer.grade(identityExercise, "sqrt(x)^2").correct).toBe(false);
    expect(mathInputRenderer.grade(identityExercise, "x + 1/0").correct).toBe(false);
    expect(mathInputRenderer.grade(linearExercise, "4x + sqrt(-1)").correct).toBe(false);
  });

  it("returns the hint", () => {
    expect(mathInputRenderer.getHint(linearExercise)).toBe(linearExercise.hint);
    expect(mathInputRenderer.getHint(quadraticExercise)).toBeUndefined();
  });
});
