import { describe, expect, it } from "vitest";
import { codeCompletionRenderer } from "./codeCompletion.js";

const exercise = {
  id: "ex-code-1",
  type: "code_completion" as const,
  prompt: "Complete the function to add two numbers.",
  language: "typescript",
  starterCode: "function add(a: number, b: number) { /* ... */ }",
  tests: [
    { id: "t1", code: "expect(add(2, 3)).toBe(5)" },
    { id: "t2", code: "expect(add(-1, 1)).toBe(0)" },
  ],
  hint: "Return the sum of a and b.",
  explanation: "Use the + operator to add the two parameters.",
};

const solution = "function add(a: number, b: number) { return a + b; }";

describe("codeCompletionRenderer", () => {
  it("has the code_completion type", () => {
    expect(codeCompletionRenderer.type).toBe("code_completion");
  });

  it("marks submission correct when all sandbox test results pass", () => {
    const feedback = codeCompletionRenderer.grade(exercise, {
      code: solution,
      testResults: [
        { id: "t1", passed: true },
        { id: "t2", passed: true },
      ],
    });
    expect(feedback.correct).toBe(true);
    expect(feedback.message).toMatch(/correct/i);
    expect(feedback.explanation).toBe(exercise.explanation);
  });

  it("marks submission incorrect when any test fails or is missing", () => {
    const failed = codeCompletionRenderer.grade(exercise, {
      code: solution,
      testResults: [
        { id: "t1", passed: true },
        { id: "t2", passed: false, error: "Expected 0, received 2" },
      ],
    });
    expect(failed.correct).toBe(false);
    expect(failed.message).toContain("1 of 2");
    expect(failed.message).toContain("t2");
    expect(failed.message).toContain("Expected 0, received 2");

    const missing = codeCompletionRenderer.grade(exercise, {
      code: solution,
      testResults: [{ id: "t1", passed: true }],
    });
    expect(missing.correct).toBe(false);
    expect(missing.message).toContain("1 of 2");
  });

  it("rejects empty or unchanged starter code", () => {
    const empty = codeCompletionRenderer.grade(exercise, "   ");
    expect(empty.correct).toBe(false);
    expect(empty.message).toMatch(/write/i);

    const unchanged = codeCompletionRenderer.grade(exercise, exercise.starterCode);
    expect(unchanged.correct).toBe(false);
    expect(unchanged.message).toMatch(/starter/i);
  });

  it("discloses that a sandbox is required when no testResults are supplied", () => {
    const feedback = codeCompletionRenderer.grade(exercise, solution);
    expect(feedback.correct).toBe(false);
    expect(feedback.message).toMatch(/sandbox/i);
    expect(feedback.message).toContain("2 tests");
  });

  it("returns the hint", () => {
    expect(codeCompletionRenderer.getHint(exercise)).toBe(exercise.hint);
  });
});
