import { describe, expect, it } from "vitest";
import { LessonSchema, LessonSection } from "../src/index.js";

const intro: LessonSection = { id: "s1", type: "intro", content: "intro" };
const whyItMatters: LessonSection = { id: "s2", type: "why_it_matters", content: "why" };
const example: LessonSection = { id: "s3", type: "example", content: "example" };
const guidedPractice: LessonSection = {
  id: "s4",
  type: "guided_practice",
  exercises: [{ id: "e1", type: "true_false", prompt: "p", statement: "s", correctAnswer: true }],
};
const test: LessonSection = {
  id: "s5",
  type: "test",
  exercises: [{ id: "e2", type: "true_false", prompt: "p", statement: "s", correctAnswer: true }],
};
const feedback: LessonSection = { id: "s6", type: "feedback", content: "feedback" };
const application: LessonSection = { id: "s7", type: "application", content: "application" };

function lessonWith(sections: LessonSection[]) {
  return { id: "lesson-1", conceptId: "concept-1", title: "Test lesson", sections };
}

describe("lesson-flow invariant", () => {
  it("accepts the full correct order", () => {
    const result = LessonSchema.safeParse(
      lessonWith([intro, whyItMatters, example, guidedPractice, test, feedback, application]),
    );
    expect(result.success).toBe(true);
  });

  it("accepts a subset that still respects relative order", () => {
    const result = LessonSchema.safeParse(lessonWith([intro, example, test, feedback]));
    expect(result.success).toBe(true);
  });

  it("rejects test appearing before intro", () => {
    const result = LessonSchema.safeParse(lessonWith([test, intro]));
    expect(result.success).toBe(false);
  });

  it("rejects test appearing before example", () => {
    const result = LessonSchema.safeParse(lessonWith([intro, whyItMatters, test, example]));
    expect(result.success).toBe(false);
  });

  it("rejects test appearing before guided_practice", () => {
    const result = LessonSchema.safeParse(
      lessonWith([intro, whyItMatters, example, test, guidedPractice]),
    );
    expect(result.success).toBe(false);
  });

  it("rejects feedback appearing before test", () => {
    const result = LessonSchema.safeParse(lessonWith([intro, feedback, test]));
    expect(result.success).toBe(false);
  });

  it("rejects a lesson with no sections", () => {
    const result = LessonSchema.safeParse(lessonWith([]));
    expect(result.success).toBe(false);
  });
});
