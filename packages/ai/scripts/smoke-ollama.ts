#!/usr/bin/env node
/**
 * Live smoke test against a real Ollama server. Not run by `pnpm -w test`;
 * run it directly with OLLAMA_HOST set, e.g.:
 *   OLLAMA_HOST=http://localhost:11434 pnpm --filter @learnloop/ai exec tsx scripts/smoke-ollama.ts
 */
import { OllamaContentProvider } from "../src/ollama/ollama-provider.js";

async function main(): Promise<void> {
  const host = process.env.OLLAMA_HOST;
  if (!host) {
    console.log("OLLAMA_HOST is not set; skipping the live Ollama smoke test.");
    return;
  }

  const provider = new OllamaContentProvider({
    host,
    model: process.env.OLLAMA_MODEL ?? "gemma3:4b",
  });

  const lesson = await provider.generateLesson({
    lessonId: "lesson-smoke-fractions",
    conceptId: "concept-numerator-denominator",
    conceptTitle: "Numerator and denominator",
    lessonTitle: "What is a fraction?",
    sourceText:
      "A fraction represents a part of a whole. The numerator is the number above the fraction bar, and " +
      "the denominator is the number below it, showing how many equal parts make up the whole.",
  });

  console.log(`Generated and validated lesson "${lesson.title}" with ${lesson.sections.length} sections.`);
}

main().catch((err) => {
  console.error("Live Ollama smoke test failed:", err);
  process.exitCode = 1;
});
