import { describe, expect, it } from "vitest";
import {
  CreateCourseRequestSchema,
  SubmitResponseRequestSchema,
  SubmitResponseResponseSchema,
  TodaysReviewsResponseSchema,
} from "../src/index.js";

describe("API contracts", () => {
  it("validates a create-course request", () => {
    const result = CreateCourseRequestSchema.safeParse({
      learnerId: "learner-1",
      topic: "Photosynthesis",
    });
    expect(result.success).toBe(true);
  });

  it("validates a submit-response request with a freeform answer", () => {
    const result = SubmitResponseRequestSchema.safeParse({
      learnerId: "learner-1",
      lessonId: "lesson-1",
      exerciseId: "ex-1",
      answer: { optionId: "b" },
      responseMs: 1200,
    });
    expect(result.success).toBe(true);
  });

  it("validates a submit-response response embedding a learner event", () => {
    const result = SubmitResponseResponseSchema.safeParse({
      correct: true,
      event: {
        id: "evt-1",
        learnerId: "learner-1",
        occurredAt: "2026-01-01T00:00:00.000Z",
        type: "exercise_answered",
        exerciseId: "ex-1",
        lessonId: "lesson-1",
        correct: true,
        responseMs: 1200,
      },
    });
    expect(result.success).toBe(true);
  });

  it("validates today's reviews response", () => {
    const result = TodaysReviewsResponseSchema.safeParse({ conceptIds: ["concept-1"] });
    expect(result.success).toBe(true);
  });
});
