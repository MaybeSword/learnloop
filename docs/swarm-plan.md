# Swarm plan: LearnLoop (working name)

A free, open-source, mobile-first AI learning app. You type something you want to learn, it builds a
personalized course, teaches it in short interactive lessons, and keeps it in memory with spaced repetition.

It borrows proven *mechanics* from Tomo, Duolingo, Brilliant, Anki, NotebookLM and Khan Academy, but it has
its own name, mascot, visual design and content. It does not copy any product's branding, art or screens.

No subscriptions, no paywalls and no ads. License: MIT (AGPL is the alternative if forks must stay open).

## Design choices that differ from the original prompt

- **No commercialization.** Billing, RevenueCat, Stripe, credits, tiers and creator payouts are all removed.
- **Small, local AI by default.** Courses are generated on your own machine with a small open model through
  Ollama. No cloud LLM and no API key are required (see "AI strategy").
- **Runs offline.** Seeded courses and a deterministic content engine work with no model at all.
- **Self-hostable.** You can run it with one command (`docker compose up` or `pnpm dev`) on Supabase
  local or plain Postgres.

## AI strategy: small models, not a large LLM

The app uses three layers, from cheapest to most capable. Every layer sits behind one `ContentProvider`
interface, so you can switch between them.

1. **No AI (always on).**
   - FSRS spaced repetition, the mastery model, adaptive lesson selection, streaks and XP are plain code.
   - Seeded and community courses are plain JSON.
   - Some exercises are built by templates with no model: cloze/fill-in-the-blank from source sentences,
     flashcards from term/definition pairs, matching and ordering.
   - Math answers are checked with a CAS (mathjs or nerdamer). Code answers are checked by running tests in a sandbox.
2. **Small local model (the default AI): Ollama + `gemma3:4b`.**
   - `gemma3:4b` is already installed on this Mac (an M4 with 16 GB).
   - Optional alternatives: `qwen2.5:3b` or `llama3.2:3b` for speed, `qwen2.5:7b` for quality.
   - Ollama's structured outputs (a JSON schema passed in `format`) plus Zod validation and automatic repair
     keep small models producing valid course JSON.
   - Small models make up facts more often, so the pipeline is built around that weakness:
     - **Ground in sources first.** Retrieve from Wikipedia, OpenStax or Wikibooks, or the user's own PDF or
       notes, then ask the model only to restructure and explain what was retrieved, never to recall facts on its own.
     - **Generate small units.** One lesson or concept per call, never a whole course in one call.
     - **Verify after generating.** A second pass checks each answer key against the source text, math goes
       through the CAS, and anything that fails is regenerated or flagged.
     - **Use local embeddings** for search, deduplication and the knowledge graph:
       `nomic-embed-text` through Ollama, or transformers.js, stored in pgvector.
3. **Optional cloud model (bring your own key).** Any OpenAI-compatible endpoint works: free tiers such as
   Groq or OpenRouter's free models, or a paid key. It's off by default and is never needed.

On phones, the app calls an Ollama server on your computer or home server. Running a model fully on the
phone (llama.rn or MLC) is a stretch goal for Phase 4.

## Repo layout (fixed in Wave 0)
```
apps/mobile        Expo + Expo Router + Reanimated + Rive
apps/web           Next.js + Tailwind + Motion
packages/schema    Zod: course tree, 14 exercise types, learner events, API contracts  (source of truth)
packages/content   ContentProvider: seeded | template | ollama | openai-compatible
packages/ai        prompts, generation pipeline, grounding/retrieval, validators, cache
packages/learner   FSRS (ts-fsrs), concept mastery, adaptive selection, test-out (pure TS)
packages/ui        design tokens + RN/web components + lesson renderers
packages/db        Supabase/Postgres migrations, RLS, seed, generated types
services/jobs      background generation and ingestion (Inngest, or a simple Postgres job queue)
content/seed       open-licensed seeded courses
docs/              PRD, ADRs, research, ERD, API spec, deployment, this plan
```

## Waves

### Wave 0: contracts (Claude)
- Scaffold the monorepo: pnpm, Turborepo, TypeScript, Vitest, ESLint, CI, LICENSE, CONTRIBUTING.
- Write ADRs: stack, local-first AI, Postgres/Supabase, job queue, demo mode.
- Write `packages/schema`. The lesson-flow rule is enforced in the schema: intro → why it matters → example →
  guided practice → test → feedback → application. That means no assessment before teaching.
- **Gate:** schemas compile, fixtures validate, CI is green.

### Wave 1: foundations (parallel)
| Agent | Role | Owns | Delivers |
|---|---|---|---|
| research | research | docs/research | Competitive mechanics analysis, digest of complaints from reviews, 3 original name/brand options |
| db | implement | packages/db | Schema (commercial tables dropped), ERD, migrations, indexes, RLS plus tests, seed |
| content | implement | packages/content, packages/ai | Provider interface; Ollama provider with JSON-schema output, repair and retry; template generators; Wikipedia/OpenStax retrieval; cache |
| learner | implement | packages/learner | FSRS, mastery model, next-item selection, test-out; full unit tests |
| design | frontend | packages/ui | Design system: tokens, type, color in light and dark, tactile components, mascot concept, motion, loading/empty/error states |
| fixtures | bulk | content/seed | 3 to 5 realistic open-licensed seeded courses with every exercise type |

**Gate (Claude):** RLS tests pass; Ollama + gemma3:4b produces a valid lesson and the seeded mode works;
FSRS tests pass; design tokens reviewed; PRD written and brand chosen.

### Wave 2: vertical slice
| Agent | Role | Owns |
|---|---|---|
| lesson-engine | implement | packages/ui/lesson: MCQ, true/false, cloze, matching, ordering, short answer, flashcards, feedback, hints |
| mobile-flow | frontend | apps/mobile: onboarding → generation progress → roadmap → lesson → completion → home |
| api | implement | create course, generate next lesson, submit response, today's reviews |
| e2e | test | Maestro/Playwright test of the full slice |

**Gate:** enter a subject, get a course, finish a lesson, get feedback, relaunch the app, and the progress is
still there. This must work both offline (seeded) and with local Ollama. Claude runs it by hand before calling it done.

### Wave 3: learning intelligence
- **Tutor:** inside any lesson, with the 6 quick actions, using the local model.
- **Ingestion:** PDFs, slides, notes and URLs are split into chunks, embedded locally into pgvector, and used for
  grounded generation with citations.
- **Accuracy:** answer-key verification, a CAS for math, "sourced" vs "generated" labels, uncertainty disclosure,
  and never inventing a citation.
- **Diagnostic placement, adaptive difficulty, and 9 teaching personalities.** Personalities change tone,
  never facts.
- **Advanced exercises:** diagrams, math input, code completion, scenarios, case studies.
- **Gate:** a 50-claim accuracy eval on generated courses using gemma3:4b.

### Wave 4: engagement and community (no money)
- XP, streaks, streak freeze, daily goals, badges, local notifications.
- Leagues and friend challenges that are opt-in and privacy-respecting.
- Course library and sharing: export and import course JSON, a public course index in the repo/registry,
  ratings, accuracy reports, remixing under open licenses.
- Self-hosted analytics are optional (PostHog self-host) and off by default.

### Wave 5: differentiation
- Cross-course knowledge graph, interactive simulations, study groups, on-device models, LMS/LTI export.

## Running rules
- Launch with `herdr-spawn --role <role> --name <name> --cwd <worktree> "<task + owned paths + gate>"`,
  then `hc wait <name>`.
- Each agent gets its own git worktree and branch and only touches the paths it owns.
  Changes to `packages/schema` go through Claude.
- Reviews always go to a different model from the author (`--avoid <author>`). Claude reviews before any merge to main.
- At most about 5 agents at once. If a provider hits its limit, use `herdr-spawn limit <agent> 3h`.
- Definition of done: implemented, tested, and run. Anything demo-only is labeled in the UI.
