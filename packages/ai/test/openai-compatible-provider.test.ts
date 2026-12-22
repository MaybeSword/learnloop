import { describe, expect, it, vi } from "vitest";
import { OpenAiCompatibleContentProvider } from "../src/openai/openai-compatible-provider.js";

const VALID_GENERATED_LESSON = {
  introContent: "A fraction represents a part of a whole.",
  whyItMattersContent: "Fractions let us describe portions precisely.",
  exampleContent: "A pizza cut into 4 slices: eating 1 slice is 1/4.",
  guidedPracticeExercises: [{ prompt: "What is the denominator in 3/4?", options: ["3", "4"], correctOptionIndex: 1 }],
  testExercises: [{ prompt: "What is the numerator in 1/2?", options: ["1", "2"], correctOptionIndex: 0 }],
  feedbackContent: "Nice work with numerators and denominators.",
  applicationContent: "Spot a fraction in a recipe today.",
};

function chatResponse(content: string): Response {
  return {
    ok: true,
    status: 200,
    json: async () => ({ choices: [{ message: { content } }] }),
    text: async () => content,
  } as unknown as Response;
}

const baseRequest = {
  lessonId: "lesson-fractions-openai",
  conceptId: "concept-numerator-denominator",
  conceptTitle: "Numerator and denominator",
  lessonTitle: "What is a fraction?",
  sourceText: "A fraction represents a part of a whole.",
};

describe("OpenAiCompatibleContentProvider", () => {
  it("reports its source", () => {
    expect(new OpenAiCompatibleContentProvider().source).toBe("openai_compatible");
  });

  it("sends an Authorization header and json_schema response_format, and validates the result", async () => {
    const fetchFn = vi.fn().mockResolvedValue(chatResponse(JSON.stringify(VALID_GENERATED_LESSON)));
    const provider = new OpenAiCompatibleContentProvider({
      apiKey: "test-key",
      baseUrl: "https://api.groq.com/openai/v1",
      model: "llama-3.1-8b-instant",
      fetchFn,
    });

    const lesson = await provider.generateLesson(baseRequest);

    const [url, init] = fetchFn.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
    expect((init.headers as Record<string, string>).authorization).toBe("Bearer test-key");
    const body = JSON.parse(init.body as string);
    expect(body.response_format.type).toBe("json_schema");
    expect(lesson.title).toBe("What is a fraction?");
  });

  it("repairs after a schema-invalid response", async () => {
    const invalid = { ...VALID_GENERATED_LESSON, guidedPracticeExercises: [] };
    const fetchFn = vi
      .fn()
      .mockResolvedValueOnce(chatResponse(JSON.stringify(invalid)))
      .mockResolvedValueOnce(chatResponse(JSON.stringify(VALID_GENERATED_LESSON)));
    const provider = new OpenAiCompatibleContentProvider({ fetchFn });

    const lesson = await provider.generateLesson(baseRequest);

    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect(lesson.id).toBe("lesson-fractions-openai");
  });
});
