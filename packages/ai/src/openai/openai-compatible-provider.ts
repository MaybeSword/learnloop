import type { ContentProvider, GenerateLessonRequest } from "@learnloop/content";
import type { Lesson } from "@learnloop/schema";
import type { FetchLike } from "../retrieval/types.js";
import { generateLessonWithModel } from "../generation/generate-lesson.js";

export const DEFAULT_OPENAI_COMPATIBLE_BASE_URL = "https://api.openai.com/v1";
export const DEFAULT_OPENAI_COMPATIBLE_MODEL = "gpt-4o-mini";

export interface OpenAiCompatibleProviderOptions {
  /** Any OpenAI-compatible endpoint: OpenAI, Groq, OpenRouter, a local server, etc. */
  baseUrl?: string;
  model?: string;
  apiKey?: string;
  fetchFn?: FetchLike;
  maxAttempts?: number;
}

interface ChatCompletionResponse {
  choices: Array<{ message: { content: string } }>;
}

/**
 * ContentProvider backed by any OpenAI-compatible chat completions endpoint,
 * using `response_format.json_schema` for structured output plus the same
 * Zod validate/repair/retry loop as the Ollama provider. Off by default;
 * only used when the caller supplies a base URL and/or API key.
 */
export class OpenAiCompatibleContentProvider implements ContentProvider {
  readonly source = "openai_compatible" as const;
  private readonly baseUrl: string;
  private readonly model: string;
  private readonly apiKey: string | undefined;
  private readonly fetchFn: FetchLike;
  private readonly maxAttempts: number;

  constructor(options: OpenAiCompatibleProviderOptions = {}) {
    this.baseUrl = options.baseUrl ?? DEFAULT_OPENAI_COMPATIBLE_BASE_URL;
    this.model = options.model ?? DEFAULT_OPENAI_COMPATIBLE_MODEL;
    this.apiKey = options.apiKey;
    this.fetchFn = options.fetchFn ?? fetch;
    this.maxAttempts = options.maxAttempts ?? 3;
  }

  async generateLesson(request: GenerateLessonRequest): Promise<Lesson> {
    return generateLessonWithModel(
      request,
      (prompt, jsonSchema) => this.callChatCompletions(prompt, jsonSchema),
      this.maxAttempts,
    );
  }

  private async callChatCompletions(prompt: string, jsonSchema: unknown): Promise<string> {
    const headers: Record<string, string> = { "content-type": "application/json" };
    if (this.apiKey) headers.authorization = `Bearer ${this.apiKey}`;

    const res = await this.fetchFn(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: this.model,
        messages: [{ role: "user", content: prompt }],
        response_format: {
          type: "json_schema",
          json_schema: { name: "generated_lesson", schema: jsonSchema, strict: true },
        },
      }),
    });
    if (!res.ok) {
      throw new Error(`OpenAI-compatible request failed with status ${res.status}: ${await res.text()}`);
    }
    const json = (await res.json()) as ChatCompletionResponse;
    const content = json.choices[0]?.message.content;
    if (!content) throw new Error("OpenAI-compatible response had no message content.");
    return content;
  }
}
