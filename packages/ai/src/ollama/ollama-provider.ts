import type { ContentProvider, GenerateLessonRequest } from "@learnloop/content";
import type { Lesson } from "@learnloop/schema";
import type { FetchLike } from "../retrieval/types.js";
import { generateLessonWithModel } from "../generation/generate-lesson.js";

export const DEFAULT_OLLAMA_HOST = "http://localhost:11434";
export const DEFAULT_OLLAMA_MODEL = "gemma3:4b";

export interface OllamaProviderOptions {
  host?: string;
  model?: string;
  fetchFn?: FetchLike;
  /** Total attempts (first try + repairs) before giving up. */
  maxAttempts?: number;
}

interface OllamaGenerateResponse {
  response: string;
}

/**
 * ContentProvider backed by a local Ollama server, using structured output
 * (a JSON schema passed in `format`) plus Zod validation with repair and
 * retry when the model's output doesn't validate.
 */
export class OllamaContentProvider implements ContentProvider {
  readonly source = "ollama" as const;
  private readonly host: string;
  private readonly model: string;
  private readonly fetchFn: FetchLike;
  private readonly maxAttempts: number;

  constructor(options: OllamaProviderOptions = {}) {
    this.host = options.host ?? DEFAULT_OLLAMA_HOST;
    this.model = options.model ?? DEFAULT_OLLAMA_MODEL;
    this.fetchFn = options.fetchFn ?? fetch;
    this.maxAttempts = options.maxAttempts ?? 3;
  }

  async generateLesson(request: GenerateLessonRequest): Promise<Lesson> {
    return generateLessonWithModel(
      request,
      (prompt, jsonSchema) => this.callOllama(prompt, jsonSchema),
      this.maxAttempts,
    );
  }

  private async callOllama(prompt: string, jsonSchema: unknown): Promise<string> {
    const res = await this.fetchFn(`${this.host}/api/generate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        prompt,
        format: jsonSchema,
        stream: false,
      }),
    });
    if (!res.ok) {
      throw new Error(`Ollama request failed with status ${res.status}: ${await res.text()}`);
    }
    const json = (await res.json()) as OllamaGenerateResponse;
    return json.response;
  }
}
