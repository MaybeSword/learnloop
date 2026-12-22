// Loads the real migration SQL (schema + indexes, minus RLS/extension
// statements pg-mem can't parse) into an in-memory pg-mem database, so
// tests run against the actual DDL we ship rather than a hand copy of it.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { newDb, type IMemoryDb } from "pg-mem";

const MIGRATIONS_DIR = fileURLToPath(new URL("../../migrations/", import.meta.url));

function readMigration(file: string): string {
  return readFileSync(new URL(file, `file://${MIGRATIONS_DIR}`), "utf8");
}

/**
 * pg-mem doesn't implement `create extension`, `auth.uid()`, RLS syntax
 * (`enable row level security` / `create policy`), or `language plpgsql`
 * functions/triggers (all verified empirically) — so this loads only the
 * real table/enum/index DDL from migrations 0002-0003. 0004 (the
 * current_learner_id() function), 0005 (RLS policies) and 0006 (ownership
 * triggers) are exercised in test/rls.test.ts and test/schema.test.ts
 * against hand-matched equivalents instead; see their comments for how and
 * for the gap that leaves (no test runs CREATE POLICY or a plpgsql trigger
 * itself — that needs a real Postgres/Supabase).
 */
export function buildTestDb(): IMemoryDb {
  // autoCreateForeignKeyIndices is left off: migrations/0003_indexes.sql
  // already creates every index we ship, and pg-mem's auto-generated FK
  // index on a composite-PK table (concept_review_state) was observed to
  // make an impure function's result look cached across rows — turning it
  // off avoids that and keeps the loaded indexes exactly the ones we ship.
  const db = newDb();
  db.public.registerFunction({
    name: "gen_random_uuid",
    returns: "uuid" as never,
    implementation: () => crypto.randomUUID(),
  });

  db.public.none(readMigration("0002_tables.sql"));
  db.public.none(readMigration("0003_indexes.sql"));
  return db;
}
