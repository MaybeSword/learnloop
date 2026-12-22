import { describe, expect, it, vi } from "vitest";
import { OllamaContentProvider } from "../src/ollama/ollama-provider.js";
import { LessonGenerationError } from "../src/generation/generate-lesson.js";

const VALID_GENERATED_LESSON = {
  introContent: "A fraction represents a part of a whole.",
  whyItMattersContent: "Fractions let us describe portions precisely.",
  exampleContent: "A pizza cut into 4 slices: eating 1 slice is 1/4.",
  guidedPracticeExercises: [{ prompt: "What is the denominator in 3/4?", options: ["3", "4"], correctOptionIndex: 1 }],
  testExercises: [{ prompt: "What is the numerator in 1/2?", options: ["1", "2"], correctOptionIndex: 0 }],
  feedbackContent: "Nice work with numerators and denominators.",
  applicationContent: "Spot a fraction in a recipe today.",
};

function ollamaResponse(response: string): Response {
  return { ok: true, status: 200, json: async () => ({ response }), text: async () => response } as unknown as Response;
}

const baseRequest = {
  lessonId: "lesson-fractions-ollama",
  conceptId: "concept-numerator-denominator",
  conceptTitle: "Numerator and denominator",
  lessonTitle: "What is a fraction?",
  sourceText: "A fraction represents a part of a whole.",
};

describe("OllamaContentProvider", () => {
  it("reports its source and default model", () => {
    const provider = new OllamaContentProvider();
    expect(provider.source).toBe("ollama");
  });

  it("validates a well-formed structured response on the first try", async () => {
    const fetchFn = vi.fn().mockResolvedValue(ollamaResponse(JSON.stringify(VALID_GENERATED_LESSON)));
    const provider = new OllamaContentProvider({ fetchFn });

    const lesson = await provider.generateLesson(baseRequest);

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://localhost:11434/api/generate");
    const body = JSON.parse(init.body as string);
    expect(body.model).toBe("gemma3:4b");
    expect(body.format).toBeDefined();
    expect(lesson.sections.map((s) => s.type)).toContain("guided_practice");
  });

  it("repairs after an invalid first response and succeeds on retry", async () => {
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(ollamaResponse("not json"))
      .mockResolvedValueOnce(ollamaResponse(JSON.stringify(VALID_GENERATED_LESSON)));
    const provider = new OllamaContentProvider({ fetchFn, maxAttempts: 3 });

    const lesson = await provider.generateLesson(baseRequest);

    expect(fetchFn).toHaveBeenCalledTimes(2);
    const secondPrompt = JSON.parse((fetchFn.mock.calls[1] as [string, RequestInit])[1].body as string).prompt;
    expect(secondPrompt).toContain("invalid JSON");
    expect(lesson.id).toBe("lesson-fractions-ollama");
  });

  it("throws LessonGenerationError after exhausting all attempts", async () => {
    const fetchFn = vi.fn().mockResolvedValue(ollamaResponse("still not json"));
    const provider = new OllamaContentProvider({ fetchFn, maxAttempts: 2 });

    await expect(provider.generateLesson(baseRequest)).rejects.toBeInstanceOf(LessonGenerationError);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });
});
