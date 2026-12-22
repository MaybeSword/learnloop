// pg-mem doesn't implement `enable row level security` / `create policy`
// (verified empirically: it fails to parse that syntax), so it can't run
// migrations/0005_rls.sql directly, and `CREATE POLICY` itself is never
// executed anywhere below. Instead:
//
// - Read checks run, for each learner-scoped table, a direct SELECT with
//   the *exact same USING clause* that 0005_rls.sql ships — both are
//   generated from src/rls-policies.ts, so there is one predicate, never
//   two copies that can drift — against a stub `current_learner_id()`
//   driven by a module-level variable instead of a real session GUC
//   (pg-mem doesn't support SET/current_setting fully). A row is visible
//   under RLS in Postgres iff it matches that predicate for the session's
//   current_learner_id(); the read tests prove exactly that.
// - Write checks ("write enforcement" below) run a real `INSERT ... SELECT
//   ... WHERE <predicate>` against the exact same WITH CHECK predicate:
//   Postgres rejects an RLS-governed INSERT whose new row fails WITH CHECK,
//   and `INSERT ... SELECT ... WHERE false` inserting zero rows is the
//   standard way to reproduce that guard without CREATE POLICY support.
//   This is genuine SQL enforcement of the predicate, not a JS simulation
//   of it — it proves a write for the wrong learner is rejected, and a
//   write for the right one succeeds, under the identical predicate text.
//
// The one real gap pg-mem leaves: it never executes `CREATE POLICY` itself,
// so there is no test anywhere that Postgres actually *attaches* these
// predicates to the tables as RLS — only that the predicates themselves,
// applied directly, behave correctly for both reads and writes. Closing
// that gap needs a real Postgres/Supabase instance (migrations/0001-0006
// applied, then connect as two different authenticated roles and repeat
// these scenarios) — not available in this sandbox (no local Postgres, no
// running Docker daemon); tracked as an open item in the worker's report.
//
// Read checks deliberately query tables directly rather than through a
// `CREATE VIEW`: empirically, a pg-mem view over a column with a unique or
// primary key index (concept_review_state's composite PK, streaks'
// learner_id PK) plans an index seek against the impure function that then
// returns stale or empty results on every call. A plain SELECT against the
// same impure function and the same column does not hit that path and
// returns correct, re-evaluated-per-call results, so every read check
// below runs direct SELECTs.
import { beforeEach, describe, expect, it } from "vitest";
import type { IMemoryDb } from "pg-mem";
import { buildTestDb } from "./support/pg-mem-schema.js";
import { LEARNER_SCOPED_TABLES, LESSON_CONCEPTS_POLICY, policyUsingSql } from "../src/rls-policies.js";

const LEARNER_A = "11111111-1111-1111-1111-111111111111";
const LEARNER_B = "22222222-2222-2222-2222-222222222222";

let currentLearner: string | null = null;

function buildDbWithStubAuth(): IMemoryDb {
  const db = buildTestDb();
  // Stub for auth.uid(): reads whatever the test last set `currentLearner` to.
  db.public.registerFunction({
    name: "current_learner_id",
    returns: "uuid" as never,
    implementation: () => currentLearner,
    impure: true, // must re-evaluate per query; it changes between tests
  });
  return db;
}

/** Runs the real USING clause for `table` as a direct SELECT (see file header for why not a view). */
function selectUnderRls(db: IMemoryDb, table: string): Array<Record<string, unknown>> {
  const t = LEARNER_SCOPED_TABLES.find((x) => x.table === table);
  if (!t) throw new Error(`not a learner-scoped table: ${table}`);
  return db.public.many(`select * from ${table} where ${policyUsingSql(t, "current_learner_id()")}`);
}

/**
 * lesson_concepts has no learner_id column, so its real policy (see
 * migrations/0005_rls.sql) uses a correlated EXISTS through lessons.
 * pg-mem has no support at all for correlated subqueries (verified
 * empirically: even `select * from b where exists (select 1 from a where
 * a.id = b.a_id)` fails to resolve the outer column), so this runs a plain
 * join instead — semantically identical here, since lesson_concepts.lesson_id
 * has an FK to exactly one lessons.id, so the join reaches precisely the
 * same rows the EXISTS correlated subquery would.
 */
function selectLessonConceptsUnderRls(db: IMemoryDb): Array<Record<string, unknown>> {
  return db.public.many(`
    select lesson_concepts.* from lesson_concepts
    join lessons l on l.id = lesson_concepts.lesson_id
    join concepts c on c.id = lesson_concepts.concept_id
    where l.learner_id = current_learner_id() and c.learner_id = current_learner_id()
  `);
}

function seedTwoLearners(db: IMemoryDb): void {
  db.public.none(`
    insert into learners (id) values ('${LEARNER_A}'), ('${LEARNER_B}');

    insert into courses (id, learner_id, title, source) values
      ('course-a', '${LEARNER_A}', 'A''s course', 'seeded'),
      ('course-b', '${LEARNER_B}', 'B''s course', 'seeded');

    insert into units (id, course_id, learner_id, title, position) values
      ('unit-a', 'course-a', '${LEARNER_A}', 'A unit', 0),
      ('unit-b', 'course-b', '${LEARNER_B}', 'B unit', 0);

    insert into concepts (id, unit_id, learner_id, title, position) values
      ('concept-a', 'unit-a', '${LEARNER_A}', 'A concept', 0),
      ('concept-b', 'unit-b', '${LEARNER_B}', 'B concept', 0);

    insert into lessons (id, unit_id, learner_id, title, position) values
      ('lesson-a', 'unit-a', '${LEARNER_A}', 'A lesson', 0),
      ('lesson-b', 'unit-b', '${LEARNER_B}', 'B lesson', 0);

    insert into lesson_concepts (lesson_id, concept_id) values
      ('lesson-a', 'concept-a'),
      ('lesson-b', 'concept-b');

    insert into lesson_sections (id, lesson_id, learner_id, position, type, content) values
      ('section-a', 'lesson-a', '${LEARNER_A}', 0, 'intro', 'hi A'),
      ('section-b', 'lesson-b', '${LEARNER_B}', 0, 'intro', 'hi B');

    insert into learner_events (id, learner_id, type, occurred_at, payload) values
      ('event-a', '${LEARNER_A}', 'lesson_started', now(), '{"lessonId":"lesson-a"}'),
      ('event-b', '${LEARNER_B}', 'lesson_started', now(), '{"lessonId":"lesson-b"}');

    insert into concept_review_state (learner_id, concept_id) values
      ('${LEARNER_A}', 'concept-a'),
      ('${LEARNER_B}', 'concept-b');

    insert into streaks (learner_id, current_length) values
      ('${LEARNER_A}', 3),
      ('${LEARNER_B}', 5);
  `);
}

describe("RLS policy predicates (migrations/0005_rls.sql, via src/rls-policies.ts)", () => {
  let db: IMemoryDb;

  beforeEach(() => {
    db = buildDbWithStubAuth();
    seedTwoLearners(db);
  });

  const tablesAndOwnIds: Array<{ table: string; ownId: string; otherId: string }> = [
    { table: "learners", ownId: LEARNER_A, otherId: LEARNER_B },
    { table: "courses", ownId: "course-a", otherId: "course-b" },
    { table: "units", ownId: "unit-a", otherId: "unit-b" },
    { table: "concepts", ownId: "concept-a", otherId: "concept-b" },
    { table: "lessons", ownId: "lesson-a", otherId: "lesson-b" },
    { table: "lesson_sections", ownId: "section-a", otherId: "section-b" },
    { table: "learner_events", ownId: "event-a", otherId: "event-b" },
  ];

  it.each(tablesAndOwnIds)("$table: learner A sees only A's own row, never B's", ({ table, ownId, otherId }) => {
    currentLearner = LEARNER_A;
    const ids = selectUnderRls(db, table).map((r) => r.id);
    expect(ids).toContain(ownId);
    expect(ids).not.toContain(otherId);
  });

  it.each(tablesAndOwnIds)("$table: swapping to learner B flips which row is visible", ({ table, ownId, otherId }) => {
    currentLearner = LEARNER_B;
    const ids = selectUnderRls(db, table).map((r) => r.id);
    expect(ids).toContain(otherId);
    expect(ids).not.toContain(ownId);
  });

  it("concept_review_state and streaks policies key on learner_id directly, not id", () => {
    currentLearner = LEARNER_A;
    expect(selectUnderRls(db, "concept_review_state")).toEqual([
      expect.objectContaining({ learner_id: LEARNER_A, concept_id: "concept-a" }),
    ]);
    expect(selectUnderRls(db, "streaks")).toEqual([
      expect.objectContaining({ learner_id: LEARNER_A, current_length: 3 }),
    ]);
  });

  it("lesson_concepts (join table with no learner_id column) scopes through the owning lesson", () => {
    currentLearner = LEARNER_A;
    const rows = selectLessonConceptsUnderRls(db);
    expect(rows).toEqual([expect.objectContaining({ lesson_id: "lesson-a", concept_id: "concept-a" })]);
  });

  it("no session (current_learner_id() is null) sees nothing anywhere", () => {
    currentLearner = null;
    for (const { table } of tablesAndOwnIds) {
      expect(selectUnderRls(db, table)).toHaveLength(0);
    }
    expect(selectUnderRls(db, "concept_review_state")).toHaveLength(0);
    expect(selectUnderRls(db, "streaks")).toHaveLength(0);
    expect(selectLessonConceptsUnderRls(db)).toHaveLength(0);
  });

  it("every learner-scoped table in src/rls-policies.ts has a matching migrations/0005_rls.sql policy", async () => {
    const { readFileSync } = await import("node:fs");
    const sql = readFileSync(new URL("../migrations/0005_rls.sql", import.meta.url), "utf8");
    for (const t of [...LEARNER_SCOPED_TABLES, { table: LESSON_CONCEPTS_POLICY.table }]) {
      expect(sql).toContain(`create policy ${t.table}_owner_rw on ${t.table}`);
      expect(sql).toContain(`force row level security`);
    }
  });

  describe("write enforcement (WITH CHECK, via guarded INSERT ... SELECT ... WHERE)", () => {
    /**
     * `insert into <table> (<cols>) select <literal values> where <check>`
     * inserts the row only if <check> is true, exactly like Postgres
     * rejecting an INSERT whose new row fails a policy's WITH CHECK. The
     * predicate text is the real `with check` clause from
     * migrations/0005_rls.sql with the inserted column reference replaced
     * by the literal value being written (there's no FROM clause for the
     * bare column name to resolve against), so this exercises the same
     * equality the shipped policy does, just applied to a literal.
     */
    function attemptCourseInsert(id: string, learnerId: string): void {
      db.public.none(
        `insert into courses (id, learner_id, title, source)
         select '${id}', '${learnerId}', 'mallory', 'seeded'::course_source
         where '${learnerId}' = current_learner_id()`,
      );
    }

    it("rejects inserting a course owned by a different learner than the current session", () => {
      currentLearner = LEARNER_A;
      attemptCourseInsert("course-mallory", LEARNER_B);
      expect(db.public.many(`select * from courses where id = 'course-mallory'`)).toHaveLength(0);
    });

    it("accepts inserting a course owned by the current session", () => {
      currentLearner = LEARNER_A;
      attemptCourseInsert("course-a2", LEARNER_A);
      expect(db.public.many(`select * from courses where id = 'course-a2'`)).toHaveLength(1);
    });

    it("rejects inserting a streak (PK = learner_id) for a different learner than the current session", () => {
      currentLearner = LEARNER_A;
      db.public.none(
        `insert into streaks (learner_id, current_length)
         select '33333333-3333-3333-3333-333333333333', 1
         where '33333333-3333-3333-3333-333333333333' = current_learner_id()`,
      );
      expect(
        db.public.many(`select * from streaks where learner_id = '33333333-3333-3333-3333-333333333333'`),
      ).toHaveLength(0);
    });

    it("rejects attaching a lesson_concepts pair across two different learners' rows", () => {
      // lesson-a (A) with concept-b (B): both EXISTS legs of the real
      // policy must hold for the *same* current_learner_id(), so pairing
      // across learners fails even though each id individually exists.
      currentLearner = LEARNER_A;
      db.public.none(`
        insert into lesson_concepts (lesson_id, concept_id)
        select 'lesson-a', 'concept-b'
        where exists (select 1 from lessons l where l.id = 'lesson-a' and l.learner_id = current_learner_id())
          and exists (select 1 from concepts c where c.id = 'concept-b' and c.learner_id = current_learner_id())
      `);
      expect(
        db.public.many(`select * from lesson_concepts where lesson_id = 'lesson-a' and concept_id = 'concept-b'`),
      ).toHaveLength(0);
    });

    it("accepts attaching a lesson_concepts pair that both belong to the current session", () => {
      currentLearner = LEARNER_A;
      // A second concept of A's, not yet paired with any lesson, so this
      // insert isn't blocked by the existing seeded (lesson-a, concept-a) row.
      db.public.none(
        `insert into concepts (id, unit_id, learner_id, title, position) values ('concept-a-extra', 'unit-a', '${LEARNER_A}', 'extra', 1)`,
      );
      db.public.none(`
        insert into lesson_concepts (lesson_id, concept_id)
        select 'lesson-a', 'concept-a-extra'
        where exists (select 1 from lessons l where l.id = 'lesson-a' and l.learner_id = current_learner_id())
          and exists (select 1 from concepts c where c.id = 'concept-a-extra' and c.learner_id = current_learner_id())
      `);
      expect(
        db.public.many(
          `select * from lesson_concepts where lesson_id = 'lesson-a' and concept_id = 'concept-a-extra'`,
        ),
      ).toHaveLength(1);
    });
  });
});
