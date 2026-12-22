# Deployment and self-hosting

Plinth (working repo name `learnloop`) is designed to run locally or on your own hardware with no
cloud LLM, no API keys, and no paid infrastructure. See [ADR 0002](adr/0002-local-first-ai.md),
[ADR 0003](adr/0003-postgres-supabase.md), and [ADR 0004](adr/0004-job-queue.md) for the underlying
decisions.

> **Current repo status:** This repository does **not** yet ship a checked-in `docker-compose.yml`
> or a root `pnpm dev` script. Use the per-app commands below for local development, or copy the
> example Compose file into your own deployment directory for self-hosting.

## Architecture at a glance

| Component | Default | Optional alternative |
| --- | --- | --- |
| Database | Supabase (local CLI or self-hosted) | Plain Postgres 15+ (with `auth.uid()` shim) |
| Local AI | Ollama + `gemma3:4b` | No AI (`seeded` / `template`), or OpenAI-compatible BYOK endpoint |
| Embeddings | `nomic-embed-text` via Ollama (planned for `pgvector`) | In-memory store for tests (`MemoryStore`) |
| Web companion | `apps/web` (Next.js) | — |
| Mobile app | `apps/mobile` (Expo) | Calls Ollama on your computer/home server |
| Background jobs | Postgres-backed queue design (`services/jobs`) | Inngest or compatible worker behind the same interface |

## Option 1: Local development with `pnpm`

Prerequisites: **Node.js 20+** and **pnpm 9+**.

```bash
pnpm install
```

Start each app in its own terminal (there is no root `dev` script yet):

```bash
# Next.js web companion (runs against local seed data under apps/web/data/seed)
pnpm --filter @learnloop/web dev

# Expo mobile app
pnpm --filter @learnloop/mobile start
```

Verify the workspace without needing Postgres or Ollama:

```bash
pnpm -w lint
pnpm -w test
pnpm -w typecheck
```

Build all packages:

```bash
pnpm -w build
```

### Offline / seeded mode

The `seeded` `ContentProvider` requires no database and no model (see
[ADR 0005](adr/0005-demo-seeded-mode.md)). Both `apps/web` (which reads seed JSON from
`apps/web/data/seed`) and the local lesson API in [`services/api`](../services/api/README.md) run
in memory for demos, development, and tests.

## Option 2: Database setup (Supabase local or plain Postgres)

Database migrations and seeding live in `packages/db`:

- `packages/db/migrations/0001_extensions.sql` — enables `pgcrypto` (for `gen_random_uuid()`).
- `packages/db/migrations/0002_tables.sql` — core schema (no billing/subscription/credit tables).
- `packages/db/migrations/0003_indexes.sql` — indexes.
- `packages/db/migrations/0004_functions.sql` — defines `current_learner_id()` returning `auth.uid()`.
- `packages/db/migrations/0005_rls.sql` — generated RLS policies (`FORCE ROW LEVEL SECURITY` on
  learner-scoped tables). Regenerate with `pnpm --filter @learnloop/db generate:rls`.
- `packages/db/migrations/0006_ownership_integrity.sql` — triggers preventing `learner_id` drift
  between child and parent rows.
- `packages/db/seed/seed.sql` — sample seed data.

See [docs/erd.md](erd.md) for the full entity-relationship diagram.

### Supabase local (default)

Supabase provides the `auth` schema and `auth.uid()` function expected by
`0004_functions.sql`, plus local Auth and Studio.

1. Install the [Supabase CLI](https://supabase.com/docs/guides/cli) and ensure Docker is running.
2. Start a local Supabase stack in a project directory with `supabase start`.
3. Note the local Postgres connection string printed by `supabase status` (commonly
   `postgresql://postgres:postgres@127.0.0.1:54322/postgres`).
4. Apply migrations and seed data using the repo's script:

```bash
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres" \
  pnpm --filter @learnloop/db seed
```

### Plain Postgres 15+

Nothing in the core schema depends on managed Supabase features except `auth.uid()` in
`packages/db/migrations/0004_functions.sql`. On plain Postgres, provide a compatible `auth.uid()`
function before applying `0004_functions.sql` (for example, reading a per-request transaction
setting set by your API middleware):

```sql
create schema if not exists auth;

create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('app.current_learner_id', true), '')::uuid;
$$;
```

Then run the migration and seed script:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/learnloop" \
  pnpm --filter @learnloop/db seed
```

> **Note on `pgvector`:** The ingestion pipeline notes in
> [`services/ingest/README.md`](../services/ingest/README.md) and
> [ADR 0003](adr/0003-postgres-supabase.md) target `pgvector` for chunk embeddings. The current
> `0001_extensions.sql` only enables `pgcrypto`; when wiring the Postgres vector adapter, use a
> `pgvector`-enabled Postgres image (such as `pgvector/pgvector:pg16`) and add a migration enabling
> `create extension if not exists vector;`.

## Option 3: Self-hosting with Docker Compose (example)

The repo does not include a `docker-compose.yml` yet. Save the following example **outside** the
repo (or in your deployment folder) to run Postgres (`pgvector`-ready) and Ollama together:

```yaml
services:
  postgres:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_DB: learnloop
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: change-me-locally
    ports:
      - "5432:5432"
    volumes:
      - learnloop_pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d learnloop"]
      interval: 5s
      timeout: 5s
      retries: 10

  ollama:
    image: ollama/ollama:latest
    ports:
      - "11434:11434"
    volumes:
      - learnloop_ollama:/root/.ollama

volumes:
  learnloop_pgdata:
  learnloop_ollama:
```

Bring it up, pull the default model, initialize the database (after adding the `auth.uid()` shim if
not using Supabase), and run the web app:

```bash
docker compose up -d
docker compose exec ollama ollama pull gemma3:4b
# Optional, for local embeddings once the Postgres vector adapter is wired up:
docker compose exec ollama ollama pull nomic-embed-text

# Apply migrations + seed (after creating the auth.uid() function on plain Postgres)
DATABASE_URL="postgresql://postgres:change-me-locally@localhost:5432/learnloop" \
  pnpm --filter @learnloop/db seed

# Start the web companion against your host environment
pnpm --filter @learnloop/web dev
```

For production builds of `apps/web`, run:

```bash
pnpm --filter @learnloop/web build
pnpm --filter @learnloop/web exec next start
```

Bind Postgres and Ollama to `127.0.0.1` or a private VPN/LAN interface if you are on an untrusted
network; neither should be exposed publicly without authentication and TLS in front of them.

## Local AI and environment variables

These environment variables are currently read by the repo's scripts and providers:

| Variable | Default | Used by | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | *(required)* | `packages/db/seed/seed.ts` | Postgres connection string for applying migrations and seed SQL |
| `OLLAMA_HOST` | `http://localhost:11434` | `scripts/eval/run.ts`, `packages/ai/scripts/smoke-ollama.ts` | Base URL of your Ollama server (`smoke-ollama.ts` skips if unset) |
| `OLLAMA_MODEL` | `gemma3:4b` | `packages/ai/scripts/smoke-ollama.ts` | Local Ollama model override (e.g. `qwen2.5:3b`, `llama3.2:3b`, `qwen2.5:7b`) |

Provider defaults in code (when constructed programmatically without overrides):

- Ollama generation & tutor (`packages/ai`): `host = "http://localhost:11434"`, `model = "gemma3:4b"`.
- OpenAI-compatible BYOK (`packages/ai`): `baseUrl = "https://api.openai.com/v1"`,
  `model = "gpt-4o-mini"` (disabled by default; never required).

Verify a live Ollama server:

```bash
OLLAMA_HOST=http://localhost:11434 pnpm --filter @learnloop/ai exec tsx scripts/smoke-ollama.ts
OLLAMA_HOST=http://localhost:11434 pnpm --filter @learnloop/eval-accuracy eval
```

To use **Expo mobile** with Ollama on your computer or home server, point the client at your
machine's LAN or VPN address instead of `localhost`, and ensure Ollama is listening on the
appropriate interface (never the public internet).

## Security and privacy checklist

- **RLS everywhere:** Keep `FORCE ROW LEVEL SECURITY` enabled on all learner-scoped tables
  (`0005_rls.sql`) and connect with a non-superuser role in production so policies apply.
- **No accidental exposure:** Keep Postgres and Ollama off the public internet; terminate TLS at a
  reverse proxy (e.g., Caddy or Nginx) if serving `apps/web` beyond localhost.
- **API & auth boundary:** `services/api` is a trusted local Fetch handler with an in-memory store
  (see [`services/api/README.md`](../services/api/README.md)). Place real authentication and durable
  Postgres persistence in front of it before multi-user hosting.
- **URL ingestion policy:** The ingestion pipeline fails closed for URLs unless you supply a reader
  that enforces allowlisting, redirect checks, and size limits (see
  [`services/ingest/README.md`](../services/ingest/README.md)).
- **Optional analytics:** Off by default (self-hosted PostHog is noted as an optional future
  integration in [docs/swarm-plan.md](swarm-plan.md)).
