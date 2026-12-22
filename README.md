# Plinth

*(Working repo name: `learnloop`, package scope `@learnloop/*`.)*

Plinth is a free, open-source, local-first AI learning app. You pick a topic you want to learn, it
builds a structured course, teaches each concept before testing it, and schedules reviews with FSRS
spaced repetition so the material sticks.

Its mascot is **Cobb**, a stone turtle with a three-block shell representing
**Learn → Practice → Retain**.

- **No commercialization:** no billing, subscriptions, paywalls, credits, tiers, or ads.
- **Teach before test:** lessons follow a schema-enforced flow:
  `intro → why_it_matters → example → guided_practice → test → feedback → application`.
- **Three-layer AI behind one interface:**
  1. **No AI (always on):** FSRS scheduling, mastery tracking, adaptive selection, seeded JSON
     courses, template exercises, and CAS math verification (`mathjs`).
  2. **Small local model (default AI):** Ollama with `gemma3:4b`, grounded in retrieved source text,
     using JSON-schema structured outputs, Zod validation, and verification passes.
  3. **Optional cloud model (BYOK):** any OpenAI-compatible endpoint, disabled by default.
- **Offline & seeded mode:** runs without a model or network using seeded courses and deterministic
  templates.

See [docs/prd.md](docs/prd.md) for product requirements and
[docs/research/brand-options.md](docs/research/brand-options.md) for the brand rationale.

## Quick start

Prerequisites: **Node.js 20+** and **pnpm 9+**.

```bash
git clone <repo-url>
cd learnloop
pnpm install
```

Run checks across the monorepo:

```bash
pnpm -w lint
pnpm -w test
pnpm -w typecheck
```

Run the apps locally:

```bash
# Next.js companion web app (seeded mode works out of the box)
pnpm --filter @learnloop/web dev

# Expo mobile app
pnpm --filter @learnloop/mobile start
```

Optional — enable local AI generation with [Ollama](https://ollama.com):

```bash
ollama pull gemma3:4b
ollama serve
```

Then run the live Ollama smoke test or the accuracy eval:

```bash
OLLAMA_HOST=http://localhost:11434 pnpm --filter @learnloop/ai exec tsx scripts/smoke-ollama.ts
OLLAMA_HOST=http://localhost:11434 pnpm --filter @learnloop/eval-accuracy eval
```

Without `OLLAMA_HOST` reachable, the smoke test skips cleanly and the eval runs in mocked mode.
For database setup (Supabase local or plain Postgres) and self-hosting, see
[docs/deployment.md](docs/deployment.md).

## Repository layout

| Path | Description |
| --- | --- |
| `apps/mobile` | Expo + Expo Router mobile app |
| `apps/web` | Next.js + Tailwind companion web app (includes local seed data under `apps/web/data/seed`) |
| `packages/schema` | Zod contracts (course tree, exercise types, learner events, API contracts) — source of truth |
| `packages/content` | `ContentProvider` interface, seeded provider, and template generators |
| `packages/ai` | Retrieval (Wikipedia/OpenStax), Ollama & OpenAI-compatible providers, tutor, ingestion, accuracy checks |
| `packages/learner` | FSRS (`ts-fsrs`), concept mastery, adaptive selection, test-out logic |
| `packages/engage` | XP, streaks, streak freezes, daily goals, badges, local notifications, opt-in social helpers |
| `packages/ui` | Lesson renderers and advanced exercise components |
| `packages/db` | Postgres/Supabase SQL migrations, RLS policy generator, ownership-integrity triggers, seed script |
| `services/api` | Local Fetch-compatible lesson API handler (in-memory session store) |
| `services/ingest` | Notes on wiring the document/URL ingestion pipeline |
| `services/jobs` | Background job runner interface (Postgres-backed queue design; see ADR 0004) |
| `services/library` | Course JSON import/export, open-license remixing, ratings, accuracy reports, public index |
| `scripts/eval` | 50-claim accuracy evaluation script + CAS math checks |
| `e2e` | End-to-end vertical slice tests (Vitest) |
| `docs` | PRD, ADRs, ERD, deployment guide, backlog, eval report, research, swarm plan |

## Documentation

- **Product & planning**
  - [Product requirements (PRD)](docs/prd.md)
  - [Swarm plan](docs/swarm-plan.md)
  - [Orchestrator brief](docs/orchestrator.md)
  - [Progress log](docs/progress.md)
  - [Backlog](docs/backlog.md)
- **Operations & architecture**
  - [Deployment & self-hosting](docs/deployment.md)
  - [Entity-relationship diagram (ERD)](docs/erd.md)
  - [Architecture decision records (ADRs)](docs/adr/README.md)
  - [Wave 3 accuracy eval](docs/eval.md)
- **Service notes**
  - [Local lesson API](services/api/README.md)
  - [Ingestion pipeline notes](services/ingest/README.md)
- **Research**
  - [Research index](docs/research/README.md)
  - [Competitive mechanics analysis](docs/research/competitive-mechanics.md)
  - [Review complaints digest](docs/research/review-complaints-digest.md)
  - [Brand options](docs/research/brand-options.md)

## Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). Please keep Plinth free of
commercialization (no billing, subscriptions, credits, or paywalls) and avoid copying any other
product's branding, art, or screens.

## License

Licensed under the [MIT License](LICENSE).
