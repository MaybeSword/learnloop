import { describe, expect, it } from "vitest";
import { shortAnswerRenderer } from "./shortAnswer.js";

const caseInsensitive = {
  id: "ex1",
  prompt: "What gas do plants absorb?",
  type: "short_answer" as const,
  acceptedAnswers: ["carbon dioxide", "CO2"],
  caseSensitive: false,
  hint: "It's a greenhouse gas.",
};

const caseSensitive = {
  ...caseInsensitive,
  id: "ex2",
  caseSensitive: true,
  acceptedAnswers: ["CO2"],
};

describe("shortAnswerRenderer", () => {
  it("accepts a case-insensitive match by default", () => {
    expect(shortAnswerRenderer.grade(caseInsensitive, "Carbon Dioxide").correct).toBe(true);
    expect(shortAnswerRenderer.grade(caseInsensitive, "co2").correct).toBe(true);
  });

  it("rejects an unlisted answer", () => {
    expect(shortAnswerRenderer.grade(caseInsensitive, "oxygen").correct).toBe(false);
  });

  it("respects caseSensitive", () => {
    expect(shortAnswerRenderer.grade(caseSensitive, "co2").correct).toBe(false);
    expect(shortAnswerRenderer.grade(caseSensitive, "CO2").correct).toBe(true);
  });

  it("returns the hint", () => {
    expect(shortAnswerRenderer.getHint(caseInsensitive)).toBe(caseInsensitive.hint);
  });
});
