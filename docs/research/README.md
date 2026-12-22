# Research

Research deliverables for Wave 1 (`w1-research`). These documents guide design, product requirements (`docs/prd.md`), and later waves without copying any other product's branding, art, copy, or screens.

## Documents

- [Competitive mechanics analysis](./competitive-mechanics.md) — Core learning loops, retention mechanics, feedback patterns, and AI roles across Tomo, Duolingo, Brilliant, Anki, NotebookLM, and Khan Academy, plus a **Borrow / Adapt / Reject** matrix tailored to our local-first, open-source architecture.
- [Public review complaints digest](./review-complaints-digest.md) — Recurring user pain points synthesized from public App Store, Google Play, and Reddit discussions across all six apps, grouped by product and by cross-cutting theme, with concrete mitigations mapped to our codebase and waves.
- [Original name, brand, and mascot options](./brand-options.md) — Three original brand directions (**Plinth**, **Dowel**, **Furl**) with positioning, light/dark palette directions, voice guidelines, mascot animation concepts, preliminary collision notes, and a selection rubric.

## Guardrails

- **Mechanics only.** Competitors are studied strictly for pedagogical, scheduling, and UX mechanics. Do not copy their branding, mascots, layouts, copy, or visual assets.
- **No commercialization.** Billing, subscriptions, ads, hearts-as-paywalls, credits, and dark-pattern trials are explicitly rejected.
- **Local-first & offline.** Every recommendation respects our [ADR 0002](../adr/0002-local-first-ai.md) (`Ollama + gemma3:4b` default, grounded retrieval, verification) and [ADR 0005](../adr/0005-demo-seeded-mode.md) (seeded/offline mode requires no model).
- **Teach before test.** Assessment order follows the schema invariant in [lesson.ts](../../packages/schema/src/lesson.ts): `intro -> why_it_matters -> example -> guided_practice -> test -> feedback -> application`.

## Quick cross-reference to repo waves

| Finding / Deliverable | Primary consumer |
|---|---|
| Teach-before-test + active-recall mix | `packages/schema`, `packages/content`, Wave 2 lesson engine |
| Non-punitive mastery & FSRS scheduling | `packages/learner` (Wave 1), Wave 4 engagement |
| Grounded citations, "sourced vs. generated" labels, math CAS check | `packages/ai` (Wave 1), Wave 3 accuracy & ingestion |
| Typo tolerance & "why wrong" feedback | Wave 2 `packages/ui/lesson` |
| Brand selection & mascot states | `w1-design` (`packages/ui`), `ll-integrate-w1` (`docs/prd.md`) |
