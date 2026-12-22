# Contributing to LearnLoop

LearnLoop is free, open-source (MIT), and has no billing, subscriptions, or ads. Keep it that way in
any contribution.

## Getting started

```
pnpm install
pnpm -w test
pnpm -w lint
```

Node 20+, pnpm 9+. The repo is a pnpm + Turborepo monorepo:

- `apps/mobile`, `apps/web` — the Expo and Next.js apps
- `packages/schema` — Zod contracts; the source of truth for all shapes used elsewhere
- `packages/content`, `packages/ai` — course/content generation and the local-AI pipeline
- `packages/learner` — spaced repetition and mastery, pure TypeScript
- `packages/ui`, `packages/db` — design system and database/migrations
- `services/jobs` — background jobs
- `content/seed` — open-licensed seeded courses
- `docs/` — plans, ADRs, research

## Rules

- TypeScript strict mode everywhere. No `any` without a comment explaining why.
- Changes to `packages/schema` are contracts for the whole app — keep them backward-compatible where
  possible, and add fixtures/tests for new shapes.
- No commercialization: no billing, subscriptions, credits, tiers, or paywalls.
- Don't copy another product's branding, art, or screens. Mechanics can be inspired by existing apps;
  names, art, and copy must be original.
- Add or update tests for behavior you change. `pnpm -w test` and `pnpm -w lint` must pass before a PR.
- Write an ADR (`docs/adr/NNN-title.md`) for a decision that is expensive to reverse.

## Commit style

Small, focused commits. Describe the "why" when it isn't obvious from the diff.
