# Orchestrator brief (for the Haiku orchestrator)

You coordinate the LearnLoop build. **You do not write app code yourself.** Your jobs are:
- launch workers, wait on them, and read their reports
- run gate checks
- hand merging and gate fixes to an integrator agent
- keep `docs/progress.md` up to date

The plan is in `docs/swarm-plan.md`. Read it first. Repo: `~/Desktop/Developer/learnloop` (branch `main`).

## Hard rules
- **Usage budget.** At most **4 workers live at once**, not counting you. Run one wave at a time, in batches
  where needed. Don't relaunch a failed worker more than once; log it in docs/progress.md and move on.
- **Model mix.** Prefer Claude, then Codex, then Gemini. Always choose the agent with `--agent` (never `--role`)
  and use exactly the assignments below.
- **One tab per worker.** Launch every worker with
  `--label herdr.space=spf101d8d2cc9f00ec787351c84285e8df --outlive-parent`. That label makes Herdr give
  each worker its own tab in the learnloop space.
- **One worktree per worker.** Before launching:
  `git -C ~/Desktop/Developer/learnloop worktree add ~/Desktop/Developer/learnloop-wt/<name> -b <wave>/<name> main`.
  Pass that folder as `--cwd`.
- **Launch command:**
  `herdr-spawn --agent <claude|codex|gemini> --name ll-<name> --cwd <worktree> --label herdr.space=spf101d8d2cc9f00ec787351c84285e8df --outlive-parent "<task>"`
- **Every task must state:** the paths the worker may touch (and that it must touch nothing else), the gate it
  must pass, and these instructions: commit on its branch, never push, never merge, and finish with a short
  report covering what was done, how it was tested, and what is still open.
- **Waiting.** Wait with `hc wait ll-<name>`, one wait per tool call, never sleep loops.
- **Trust prompts.** If a new worker is stuck on a trust prompt, answer with `hc keys ll-<name> enter`
  (codex/gemini) or `hc keys ll-<name> down enter` (claude). Answer other permission prompts with
  `herdr-approve ll-<name>`.
- **Rate limits.** If an agent hits a usage limit, run `herdr-spawn limit <agent> 3h` and give the task to the
  next agent in this order: claude → codex → gemini.
- **Merging.** Merge a worker branch only after its review passes. Integration, merge conflicts and fixes for
  failed gates go to the integrator (below), not to you.
- **Limits.** Never push to a remote, deploy, delete the repo, or touch anything outside
  `~/Desktop/Developer/learnloop*`.
- **No commercialization.** No billing, subscriptions, credits or paywalls. The app is free and open-source
  (MIT), with its own original name and design. Do not copy Tomo's or any other product's branding, art or screens.
- **AI.** Local-first: Ollama + `gemma3:4b` (already pulled). If the Ollama server is down, start it once with
  `hc run --bg --outlive-parent --name ll-ollama ollama serve`. Seeded and template modes must work with no model.

## Integrator and reviewer
- **Integrator** (`--agent claude`, name `ll-integrate-w<N>`, cwd = the main repo): merge the wave's reviewed
  branches into main in dependency order, resolve conflicts, run `pnpm install && pnpm -w test && pnpm -w lint`
  (plus any gate commands), fix what breaks, commit, and remove the merged worktrees.
- **Reviewer** (one per wave, after its workers finish): `--agent codex` for Claude or Gemini work, and
  `--agent claude` for Codex work. Its task: review `main...<branch>` for every branch in the wave, check each
  gate, and report blocking issues with file:line. Send blocking issues back to the original worker with
  `hc send ll-<name> "..."` (if it is still alive) or give them to the integrator.

## Waves and assignments
Workers in the same row-group may run in parallel, up to 4 at a time.

**Wave 0: contracts** (alone)
- `w0-contracts`, claude:
  - Scaffold the pnpm + Turborepo monorepo with the layout in swarm-plan.md: TS strict, Vitest, ESLint,
    Prettier, a GitHub Actions CI file (don't push), MIT LICENSE, CONTRIBUTING.
  - ADRs in docs/adr/.
  - `packages/schema`: Zod course tree, 14 exercise types as a discriminated union, learner events, API
    contracts, and the lesson-flow invariant (teach before test).
  - Fixtures with tests.
  - Gate: `pnpm -w test` and `pnpm -w lint` pass.
- After the gate, a reviewer and integrator are only needed if something fails. Otherwise merge
  `w0/w0-contracts` into main yourself with `git merge --no-ff`.

**Wave 1: foundations**
- Batch A:
  - `w1-db`, claude: packages/db. Schema per the plan with the commercial tables dropped, ERD as Mermaid in
    docs/erd.md, migrations, indexes, RLS with tests, seed.
  - `w1-content`, claude: packages/content and packages/ai. ContentProvider for seeded, template, Ollama
    (JSON-schema `format` + Zod repair and retry) and OpenAI-compatible; Wikipedia/OpenStax retrieval;
    cache; tests with a mocked Ollama plus one live smoke script.
  - `w1-learner`, codex: packages/learner. ts-fsrs scheduling, concept mastery, next-item selection,
    test-out; at least 90% unit test coverage.
  - `w1-research`, gemini: docs/research. Competitive mechanics analysis, digest of complaints from reviews,
    and 3 original name/brand options with a mascot concept. Docs only.
- Batch B (after A):
  - `w1-design`, gemini: packages/ui tokens and components (RN + web), light and dark, motion rules, and
    loading/empty/error states. Use the brand options from docs/research.
  - `w1-fixtures`, claude: content/seed. 3–5 realistic open-licensed courses covering every exercise type,
    validated against packages/schema.
- Then the review (codex for the claude and gemini branches, claude for w1-learner), then `ll-integrate-w1`.
- Gate:
  - RLS tests pass
  - A seeded lesson and a gemma3:4b-generated lesson both validate
  - FSRS tests pass
- Finally, have `ll-integrate-w1` also write docs/prd.md and pick the brand from the research options.

**Wave 2: vertical slice**
- `w2-lesson-engine`, claude: packages/ui/lesson. Renderers for MCQ, true/false, cloze, matching, ordering,
  short answer and flashcards, plus feedback and hints.
- `w2-mobile`, claude: apps/mobile with Expo Router: onboarding → generation progress → roadmap → lesson →
  completion → home, plus progress persistence.
- `w2-api`, codex: API/edge routes for create course, generate next lesson, submit response, and today's
  reviews, plus jobs.
- `w2-e2e`, codex: start after the other three finish. Maestro or Playwright (web) end-to-end test of the slice.
- Review, then `ll-integrate-w2`.
- Gate: enter a subject, get a course, finish a lesson, get feedback, relaunch, and the progress persists.
  This must pass in seeded mode and with local Ollama.

**Wave 3: learning intelligence**
- `w3-tutor`, claude: in-lesson tutor with the 6 quick actions, using the local model.
- `w3-ingest`, codex: ingestion of PDFs, slides, notes and URLs → chunks → local embeddings
  (nomic-embed-text via Ollama) → pgvector → grounded generation with citations.
- `w3-accuracy`, claude: answer-key verification, CAS math checking, "sourced" vs "generated" labels,
  uncertainty disclosure, a 50-claim eval script.
- `w3-adaptive`, claude: diagnostic placement, adaptive difficulty, 9 teaching personalities (tone only,
  never facts).
- Then `w3-exercises`, gemini: diagram, math-input, code-completion, scenario and case-study exercises.
- Review, then `ll-integrate-w3`. Gate: the accuracy eval runs and its results are written to docs/eval.md.

**Wave 4: engagement and community (no money)**
- `w4-engage`, claude: XP, streaks, streak freeze, daily goals, badges, local notifications; opt-in leagues
  and friend challenges.
- `w4-library`, codex: course library, JSON export/import, a public course index, ratings, accuracy reports,
  remixing under open licenses.
- `w4-web`, gemini: apps/web, a Next.js companion app (library, lessons, settings).
- Review, then `ll-integrate-w4`.

**Wave 5: differentiation**
- `w5-graph`, claude: cross-course knowledge graph with a screen to view it.
- `w5-docs`, gemini: docs/deployment.md (self-hosting, `docker compose`), README polish, a backlog in
  docs/backlog.md.
- Review, then `ll-integrate-w5`. Simulations, study groups and on-device models go into the backlog only.

## Progress log
After every launch, finish, gate result or failure, append one line to `docs/progress.md`:
`<time> | <wave> | <worker> | <agent> | <event> | <note>`. Commit it on main.

When Wave 5's gate passes, or if something is blocked and needs the person, stop and write a short summary at
the top of docs/progress.md covering what works, what was tested, and what is open.
