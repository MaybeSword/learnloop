# 0002: Local-first AI (Ollama + gemma3:4b)

## Status
Accepted

## Context
The app must work with no subscription, no API key, and no cloud dependency, while still being
able to generate personalized lessons. Small local models hallucinate more than large cloud ones.

## Decision
- Default content provider is **Ollama running `gemma3:4b`** locally (already available on the
  target dev machine). `qwen2.5:3b`/`llama3.2:3b` are drop-in alternatives for speed,
  `qwen2.5:7b` for quality.
- All three content layers sit behind one `ContentProvider` interface in `packages/content`:
  **no-AI** (FSRS, templates, seeded JSON) is always available; **local model** is the default
  AI; **cloud model** (any OpenAI-compatible endpoint) is optional and off by default.
- Small-model weaknesses are designed around: ground generation in retrieved source text, generate
  one lesson/concept per call, verify answer keys against the source and run math through a CAS
  after generating, and use local embeddings (`nomic-embed-text`) for retrieval and dedup.
- Structured outputs (Ollama's JSON-schema `format`) plus Zod validation and automatic repair keep
  the small model's output machine-checkable.

## Consequences
- Seeded and template modes must fully work offline with zero model, independent of this ADR.
- `packages/ai`'s pipeline (retrieval -> generate -> verify) is mandatory scaffolding, not optional
  polish, because it's the mitigation for a 4B model's accuracy.
