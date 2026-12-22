import { describe, expect, it } from "vitest";
import { caseStudyRenderer } from "./caseStudy.js";

const exercise = {
  id: "ex-case-1",
  type: "case_study" as const,
  prompt: "Read the case and answer.",
  context: "A small town's water supply becomes contaminated.",
  questions: [
    {
      id: "q1",
      question: "What should be tested first?",
      acceptedAnswers: ["water quality", "the water"],
    },
    {
      id: "q2",
      question: "Who should be notified immediately?",
      acceptedAnswers: ["residents", "the public"],
    },
  ],
  hint: "Start with safety and measurement.",
  explanation: "Testing confirms contamination while public notice reduces exposure.",
};

describe("caseStudyRenderer", () => {
  it("has the case_study type", () => {
    expect(caseStudyRenderer.type).toBe("case_study");
  });

  it("marks all matching answers correct regardless of case or spacing", () => {
    const feedback = caseStudyRenderer.grade(exercise, {
      q1: "  Water   Quality ",
      q2: "THE PUBLIC",
    });
    expect(feedback.correct).toBe(true);
    expect(feedback.message).toMatch(/correct/i);
    expect(feedback.explanation).toBe(exercise.explanation);
  });

  it("reports partial progress when only some questions are answered correctly", () => {
    const feedback = caseStudyRenderer.grade(exercise, {
      q1: "the water",
      q2: "nobody",
    });
    expect(feedback.correct).toBe(false);
    expect(feedback.message).toContain("1 of 2");
  });

  it("rejects wrong or missing answers", () => {
    expect(caseStudyRenderer.grade(exercise, { q1: "soil", q2: "nobody" }).correct).toBe(false);
    expect(caseStudyRenderer.grade(exercise, {}).correct).toBe(false);
  });

  it("returns the hint", () => {
    expect(caseStudyRenderer.getHint(exercise)).toBe(exercise.hint);
  });
});
