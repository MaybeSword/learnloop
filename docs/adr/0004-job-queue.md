# 0004: Background job queue

## Status
Accepted

## Context
Course and lesson generation, ingestion of PDFs/URLs, and embedding computation are slow enough
that they shouldn't block a request/response cycle, but the app must still self-host with one
command and no extra paid infra.

## Decision
- `services/jobs` implements a simple **Postgres-backed job queue** (a `jobs` table with
  `status`/`run_at`/`attempts`, polled by a worker process) as the default, since it needs no
  extra infrastructure beyond the Postgres instance the app already requires.
- Inngest (or a similar queue) remains an option behind the same worker interface for anyone who
  wants managed retries/observability, but it is never required to run the app.

## Consequences
- Job handlers must be idempotent, since a Postgres-polling queue can redeliver on worker restart.
- No Redis or message broker is a hard dependency for self-hosting.
