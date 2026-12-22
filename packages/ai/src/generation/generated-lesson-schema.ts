import { z } from "zod";

/**
 * The shape we ask small models for: simple enough that gemma3:4b can fill
 * it reliably. We validate against this first, then map it onto the real
 * `Lesson` shape from `@learnloop/schema` and validate again there.
 */
export const GeneratedMcqSchema = z.object({
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(5),
  correctOptionIndex: z.number().int().min(0),
});
export type GeneratedMcq = z.infer<typeof GeneratedMcqSchema>;

export const GeneratedLessonSchema = z.object({
  introContent: z.string().min(1),
  whyItMattersContent: z.string().min(1),
  exampleContent: z.string().min(1),
  guidedPracticeExercises: z.array(GeneratedMcqSchema).min(1),
  testExercises: z.array(GeneratedMcqSchema).min(1),
  feedbackContent: z.string().min(1),
  applicationContent: z.string().min(1),
});
export type GeneratedLesson = z.infer<typeof GeneratedLessonSchema>;

/**
 * A JSON Schema (draft-style) describing `GeneratedLessonSchema`, for the
 * `format` field Ollama's structured-output API and OpenAI-compatible
 * `response_format.json_schema` both accept.
 */
export const GENERATED_LESSON_JSON_SCHEMA = {
  type: "object",
  properties: {
    introContent: { type: "string" },
    whyItMattersContent: { type: "string" },
    exampleContent: { type: "string" },
    guidedPracticeExercises: {
      type: "array",
      minItems: 1,
      items: mcqJsonSchema(),
    },
    testExercises: {
      type: "array",
      minItems: 1,
      items: mcqJsonSchema(),
    },
    feedbackContent: { type: "string" },
    applicationContent: { type: "string" },
  },
  required: [
    "introContent",
    "whyItMattersContent",
    "exampleContent",
    "guidedPracticeExercises",
    "testExercises",
    "feedbackContent",
    "applicationContent",
  ],
} as const;

function mcqJsonSchema() {
  return {
    type: "object",
    properties: {
      prompt: { type: "string" },
      options: { type: "array", minItems: 2, maxItems: 5, items: { type: "string" } },
      correctOptionIndex: { type: "integer", minimum: 0 },
    },
    required: ["prompt", "options", "correctOptionIndex"],
  };
}
