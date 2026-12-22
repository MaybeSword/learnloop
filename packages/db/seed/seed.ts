// Applies every migrations/*.sql file in order, then seed/seed.sql, to a
// real Postgres/Supabase database. Not runnable in this sandbox (no local
// Postgres, no Docker daemon, no network DB) — exercised only by review,
// not by `pnpm -w test`. Run with: DATABASE_URL=postgres://... pnpm
// --filter @learnloop/db seed
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Client } from "pg";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

async function main(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("Set DATABASE_URL to a Postgres connection string before running the seed script.");
  }

  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    const migrationsDir = new URL("migrations/", `file://${ROOT}`);
    const files = readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort();
    for (const file of files) {
      const sql = readFileSync(new URL(file, migrationsDir), "utf8");
      console.log(`applying ${file}`);
      await client.query(sql);
    }
    const seedSql = readFileSync(new URL("seed.sql", `file://${ROOT}seed/`), "utf8");
    console.log("applying seed/seed.sql");
    await client.query(seedSql);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
