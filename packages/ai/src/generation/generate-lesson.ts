import { LessonSchema, type Lesson } from "@learnloop/schema";
import type { GenerateLessonRequest } from "@learnloop/content";
import { GENERATED_LESSON_JSON_SCHEMA, GeneratedLessonSchema } from "./generated-lesson-schema.js";
import { buildLessonPrompt, buildRepairPrompt } from "./prompts.js";
import { toLesson } from "./to-lesson.js";

/** Calls a model with a prompt and a JSON schema, returning its raw text response. */
export type ModelCaller = (prompt: string, jsonSchema: unknown) => Promise<string>;

export class LessonGenerationError extends Error {}

function safeJsonParse(raw: string): { ok: true; value: unknown } | { ok: false; error: string } {
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Shared repair/retry loop used by every model-backed provider: ask the
 * model for structured output, Zod-validate the simplified shape, map it to
 * the real `Lesson`, and Zod-validate that too. On any failure, re-prompt
 * with the validation error and try again, up to `maxAttempts` times.
 */
export async function generateLessonWithModel(
  request: GenerateLessonRequest,
  callModel: ModelCaller,
  maxAttempts = 3,
): Promise<Lesson> {
  const basePrompt = buildLessonPrompt(request);
  let prompt = basePrompt;
  let lastErrorMessage = "no attempts made";

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const raw = await callModel(prompt, GENERATED_LESSON_JSON_SCHEMA);

    const parsedJson = safeJsonParse(raw);
    if (!parsedJson.ok) {
      lastErrorMessage = `invalid JSON: ${parsedJson.error}`;
      prompt = buildRepairPrompt(basePrompt, lastErrorMessage);
      continue;
    }

    const generated = GeneratedLessonSchema.safeParse(parsedJson.value);
    if (!generated.success) {
      lastErrorMessage = generated.error.message;
      prompt = buildRepairPrompt(basePrompt, lastErrorMessage);
      continue;
    }

    const lesson = toLesson(request, generated.data);
    const final = LessonSchema.safeParse(lesson);
    if (!final.success) {
      lastErrorMessage = final.error.message;
      prompt = buildRepairPrompt(basePrompt, lastErrorMessage);
      continue;
    }

    return final.data;
  }

  throw new LessonGenerationError(
    `Failed to generate a valid lesson for "${request.lessonId}" after ${maxAttempts} attempts: ${lastErrorMessage}`,
  );
}
