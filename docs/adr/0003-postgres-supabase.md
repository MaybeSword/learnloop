# 0003: Postgres via Supabase (local or self-hosted)

## Status
Accepted

## Context
The app needs durable storage for learners, courses, progress, and review schedules, with vector
search for retrieval-augmented generation, while staying self-hostable with one command.

## Decision
- **Postgres** is the system of record; **Supabase** (local dev via its CLI, or self-hosted) is
  the default wrapper for auth, row-level security, and generated types, but plain Postgres works
  too since nothing is Supabase-proprietary beyond RLS policies and auth.
- **pgvector** extension stores embeddings for retrieval and the knowledge graph.
- `packages/db` owns migrations, RLS policies, and generated types; no ORM lock-in beyond SQL
  migrations plus typed query helpers.
- All commercial tables (billing, subscriptions, credits) from the original concept are dropped.

## Consequences
- RLS policies must be tested, since they are the only thing standing between learners' data.
- Self-hosting means no managed-Supabase-only features can be load-bearing.
