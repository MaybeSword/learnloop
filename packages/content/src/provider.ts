import type { Lesson, CourseSource } from "@learnloop/schema";

/**
 * Input for generating or retrieving a single lesson's content. `sourceText`
 * grounds model-backed providers (ollama/openai-compatible) and feeds the
 * template provider's cloze generator; seeded providers ignore it and look
 * the lesson up by `lessonId` instead.
 */
export interface GenerateLessonRequest {
  lessonId: string;
  conceptId: string;
  conceptTitle: string;
  lessonTitle: string;
  sourceText?: string;
  termDefinitions?: Array<{ term: string; definition: string }>;
  orderedSteps?: string[];
}

/** One interface, four implementations: seeded, template, ollama, openai-compatible. */
export interface ContentProvider {
  readonly source: CourseSource;
  generateLesson(request: GenerateLessonRequest): Promise<Lesson>;
}

export class ContentProviderError extends Error {}
export class LessonNotFoundError extends ContentProviderError {
  constructor(lessonId: string) {
    super(`No seeded lesson found for lessonId "${lessonId}".`);
  }
}
