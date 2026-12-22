# Backlog

Deferred features and follow-up work for Plinth (working repo name `learnloop`). Everything here
must stay consistent with our core rules: free and open-source (MIT), no billing/subscriptions/ads,
no copied branding or screens, and local-first by default.

## Wave 5 differentiation (backlog only)

These items from [docs/swarm-plan.md](swarm-plan.md) are intentionally out of scope for the
current implementation and tracked here as future work:

### 1. Interactive simulations
- **Goal:** Let learners manipulate parameters and see immediate cause-and-effect feedback directly
  inside lessons (especially for math, physics, and economics).
- **Scope ideas:** Sandboxable client-side widgets backed by typed exercise specs in
  `packages/schema`, deterministic state checks so no LLM is required for grading, and keyboard/touch
  accessibility across web and mobile.
- **Dependencies:** Stable exercise renderer contract in `packages/ui` and offline-safe bundling
  for `apps/mobile` and `apps/web`.

### 2. Study groups
- **Goal:** Optional, privacy-respecting small cohorts for learners who want to study the same
  course together without global leaderboards or streak shaming.
- **Scope ideas:** Invite-only groups, shared course snapshots/progress check-ins, optional
  discussion notes linked to concepts, and strict opt-in visibility controls backed by RLS in
  `packages/db`.
- **Guardrails:** Keep solo/offline learning a first-class experience; no public feeds, no dark
  patterns, and no monetization. See [docs/prd.md](prd.md) and
  [docs/research/review-complaints-digest.md](research/review-complaints-digest.md).

### 3. On-device models (mobile)
- **Goal:** Run a small open model directly on the phone so course generation and tutoring work
  fully offline without calling a desktop or home-server Ollama instance.
- **Scope ideas:** Evaluate `llama.rn` or MLC LLM behind the existing `ContentProvider` interface
  (`packages/content`), gated by device RAM/storage checks, with graceful fallback to `seeded` and
  `template` modes and clear download-size consent.
- **Reference:** Noted as a Phase 4 stretch goal in [docs/swarm-plan.md](swarm-plan.md) and
  consistent with [ADR 0002](adr/0002-local-first-ai.md).

### 4. LMS / LTI export
- **Goal:** Let educators and self-hosters export Plinth courses into existing learning management
  systems and launch Plinth from them via standards.
- **Scope ideas:** Static exports (SCORM / Common Cartridge / QTI subsets) built on top of
  `services/library`'s open-licensed JSON format, plus optional LTI 1.3 launch/grade passback for
  self-hosted instances.
- **Guardrails:** Preserve open-license attribution (`MIT`, `CC-BY-SA`, `CC0`) and "sourced" vs.
  "generated" labels on every exported item.

## Operational & quality follow-ups

Concrete gaps observed across earlier waves (see [docs/progress.md](progress.md),
[docs/eval.md](eval.md), and service READMEs):

- **Live-model accuracy eval:** Re-run `scripts/eval/run.ts` against a live local Ollama
  (`gemma3:4b`) server and record non-mocked results in [docs/eval.md](eval.md).
- **Postgres `pgvector` ingestion adapter:** Implement the transactional Postgres `VectorStore`
  described in [`services/ingest/README.md`](../services/ingest/README.md) and add a `vector`
  extension migration in `packages/db/migrations/`.
- **Durable API & auth wiring:** Connect [`services/api`](../services/api/README.md) to
  `packages/db` with real learner authentication instead of the in-memory trusted local map.
- **Checked-in Docker Compose & root `dev` script:** Add a tested `docker-compose.yml` matching
  the example in [docs/deployment.md](deployment.md), plus a plain-Postgres `auth.uid()` bootstrap
  option.
- **Real browser/device E2E tests:** Upgrade `e2e/` from the current simulated Vitest store suite
  to Playwright (web) and/or Maestro (mobile) runs covering UI persistence.
- **Optional self-hosted analytics:** Evaluate opt-in, off-by-default PostHog self-hosting noted in
  [docs/swarm-plan.md](swarm-plan.md).
- **Re-review open W4 fixes & cleanup:** Complete re-review of W4 `engage`/`web` fixes and clean up
  old Wave 1 worktrees/branches noted in [docs/progress.md](progress.md).

## Explicitly excluded

Per [docs/prd.md](prd.md) and [docs/swarm-plan.md](swarm-plan.md), the following will **not** be
added to the backlog:

- Billing, subscriptions, paywalls, credits, tiers, creator payouts, or ads.
- Copying another product's branding, art, copy, or screens.
- Guilt-trip notifications, hearts-as-paywalls, or mandatory public leaderboards.
