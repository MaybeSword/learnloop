import type { FetchLike } from "../retrieval/types.js";
import { buildLessonContext, currentSection } from "./context.js";
import { buildTutorPrompt } from "./prompts.js";
import { mockTutorReply } from "./mock-tutor.js";
import type { TutorProvider } from "./tutor-provider.js";
import type { TutorRequest, TutorResponse } from "./types.js";

export const DEFAULT_TUTOR_OLLAMA_HOST = "http://localhost:11434";
export const DEFAULT_TUTOR_OLLAMA_MODEL = "gemma3:4b";

export interface OllamaTutorOptions {
  host?: string;
  model?: string;
  fetchFn?: FetchLike;
}

interface OllamaGenerateResponse {
  response: string;
}

/**
 * The in-lesson tutor backed by the local Ollama model, grounded in the
 * lesson's own text. Falls back to the mocked, model-free tutor whenever the
 * local model can't be reached or returns an unusable response, so a quick
 * action never simply fails.
 */
export class OllamaTutorProvider implements TutorProvider {
  private readonly host: string;
  private readonly model: string;
  private readonly fetchFn: FetchLike;

  constructor(options: OllamaTutorOptions = {}) {
    this.host = options.host ?? DEFAULT_TUTOR_OLLAMA_HOST;
    this.model = options.model ?? DEFAULT_TUTOR_OLLAMA_MODEL;
    this.fetchFn = options.fetchFn ?? fetch;
  }

  async respond(request: TutorRequest): Promise<TutorResponse> {
    const prompt = buildTutorPrompt({
      action: request.action,
      lessonTitle: request.lesson.title,
      lessonContext: buildLessonContext(request.lesson),
      currentSectionText: sectionContentOf(request),
      learnerQuestion: request.learnerQuestion,
    });

    try {
      const reply = await this.callOllama(prompt);
      if (!reply.trim()) throw new Error("empty response from model");
      return { action: request.action, reply: reply.trim(), source: "ollama" };
    } catch {
      return mockTutorReply(request);
    }
  }

  private async callOllama(prompt: string): Promise<string> {
    const res = await this.fetchFn(`${this.host}/api/generate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: this.model, prompt, stream: false }),
    });
    if (!res.ok) {
      throw new Error(`Ollama request failed with status ${res.status}: ${await res.text()}`);
    }
    const json = (await res.json()) as OllamaGenerateResponse;
    return json.response;
  }
}

function sectionContentOf(request: TutorRequest): string | undefined {
  const section = currentSection(request.lesson, request.currentSectionId);
  if (!section) return undefined;
  if (section.type === "guided_practice" || section.type === "test") {
    return section.exercises.map((exercise) => exercise.prompt).join("\n");
  }
  return section.content;
}
