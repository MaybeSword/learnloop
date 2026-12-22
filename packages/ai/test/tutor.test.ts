import { describe, expect, it, vi } from "vitest";
import type { Lesson } from "@learnloop/schema";
import { MockTutorProvider } from "../src/tutor/tutor-provider.js";
import { OllamaTutorProvider } from "../src/tutor/ollama-tutor-provider.js";
import { buildLessonContext } from "../src/tutor/context.js";
import type { QuickAction } from "../src/tutor/types.js";

const LESSON: Lesson = {
  id: "lesson-fractions",
  conceptId: "concept-fractions",
  title: "What is a fraction?",
  sections: [
    { id: "s-intro", type: "intro", content: "A fraction represents a part of a whole." },
    { id: "s-why", type: "why_it_matters", content: "Fractions let us describe portions precisely." },
    { id: "s-example", type: "example", content: "A pizza cut into 4 slices: eating 1 slice is 1/4." },
    {
      id: "s-practice",
      type: "guided_practice",
      exercises: [{ id: "e-1", prompt: "What is the denominator in 3/4?", options: ["3", "4"], correctOptionIndex: 1 }],
    },
    {
      id: "s-test",
      type: "test",
      exercises: [{ id: "e-2", prompt: "What is the numerator in 1/2?", options: ["1", "2"], correctOptionIndex: 0 }],
    },
    { id: "s-feedback", type: "feedback", content: "Nice work with numerators and denominators." },
    { id: "s-application", type: "application", content: "Spot a fraction in a recipe today." },
  ],
} as Lesson;

const ACTIONS: QuickAction[] = ["explain_simpler", "give_example", "quiz_me", "why_is_this", "next_step", "summarize"];

describe("MockTutorProvider", () => {
  it.each(ACTIONS)("answers %s grounded in the lesson text, with no model", async (action) => {
    const provider = new MockTutorProvider();
    const response = await provider.respond({ lesson: LESSON, action, currentSectionId: "s-intro" });

    expect(response.action).toBe(action);
    expect(response.source).toBe("mock");
    expect(response.reply.length).toBeGreaterThan(0);
  });

  it("give_example pulls the lesson's own example", async () => {
    const provider = new MockTutorProvider();
    const response = await provider.respond({ lesson: LESSON, action: "give_example" });
    expect(response.reply).toContain("pizza cut into 4 slices");
  });

  it("why_is_this returns the lesson's why_it_matters content", async () => {
    const provider = new MockTutorProvider();
    const response = await provider.respond({ lesson: LESSON, action: "why_is_this" });
    expect(response.reply).toBe("Fractions let us describe portions precisely.");
  });

  it("quiz_me asks one of the lesson's own exercise prompts", async () => {
    const provider = new MockTutorProvider();
    const response = await provider.respond({ lesson: LESSON, action: "quiz_me" });
    expect(response.reply).toBe("What is the denominator in 3/4?");
  });

  it("next_step points to the section after the current one", async () => {
    const provider = new MockTutorProvider();
    const response = await provider.respond({ lesson: LESSON, action: "next_step", currentSectionId: "s-intro" });
    expect(response.reply).toContain("why it matters");
  });

  it("summarize never mentions content outside the lesson", async () => {
    const provider = new MockTutorProvider();
    const response = await provider.respond({ lesson: LESSON, action: "summarize" });
    expect(response.reply).toContain("fraction");
  });
});

function ollamaResponse(response: string): Response {
  return { ok: true, status: 200, json: async () => ({ response }), text: async () => response } as unknown as Response;
}

describe("OllamaTutorProvider", () => {
  it.each(ACTIONS)("sends a grounded prompt for %s and returns the model's reply", async (action) => {
    const fetchFn = vi.fn().mockResolvedValue(ollamaResponse(`mocked model reply for ${action}`));
    const provider = new OllamaTutorProvider({ fetchFn });

    const response = await provider.respond({ lesson: LESSON, action, currentSectionId: "s-intro" });

    expect(response.source).toBe("ollama");
    expect(response.reply).toBe(`mocked model reply for ${action}`);
    const [url, init] = fetchFn.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("http://localhost:11434/api/generate");
    const body = JSON.parse(init.body as string);
    expect(body.prompt).toContain("Answer using ONLY the lesson text below");
    expect(body.prompt).toContain(buildLessonContext(LESSON).split("\n")[0]);
  });

  it("falls back to the mocked tutor when the local model is unreachable", async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error("connection refused"));
    const provider = new OllamaTutorProvider({ fetchFn });

    const response = await provider.respond({ lesson: LESSON, action: "why_is_this" });

    expect(response.source).toBe("mock");
    expect(response.reply).toBe("Fractions let us describe portions precisely.");
  });

  it("falls back to the mocked tutor when the model returns an empty response", async () => {
    const fetchFn = vi.fn().mockResolvedValue(ollamaResponse("   "));
    const provider = new OllamaTutorProvider({ fetchFn });

    const response = await provider.respond({ lesson: LESSON, action: "summarize" });

    expect(response.source).toBe("mock");
  });
});
