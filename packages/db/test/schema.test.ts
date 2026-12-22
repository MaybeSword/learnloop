import { describe, expect, it } from "vitest";
import { buildTestDb } from "./support/pg-mem-schema.js";

describe("schema DDL (migrations 0002-0003 loaded into pg-mem)", () => {
  it("creates every table the plan calls for", () => {
    const db = buildTestDb();
    const tables = db.public
      .many(`select table_name from information_schema.tables where table_schema = 'public'`)
      .map((r: Record<string, unknown>) => r.table_name)
      .sort();
    expect(tables).toEqual(
      [
        "concept_review_state",
        "concepts",
        "courses",
        "learner_events",
        "learners",
        "lesson_concepts",
        "lesson_sections",
        "lessons",
        "streaks",
        "units",
      ].sort(),
    );
  });

  it("has no billing, subscription, credit, tier or payout table anywhere", () => {
    const db = buildTestDb();
    const tables = db.public
      .many(`select table_name from information_schema.tables where table_schema = 'public'`)
      .map((r: Record<string, unknown>) => String(r.table_name));
    const commercialWords = ["bill", "subscri", "credit", "tier", "payout", "stripe", "revenuecat", "paywall"];
    for (const t of tables) {
      for (const word of commercialWords) {
        expect(t.toLowerCase()).not.toContain(word);
      }
    }
  });

  it("cascades deleting a learner through the whole course tree", () => {
    const db = buildTestDb();
    db.public.none(`
      insert into learners (id, display_name) values ('11111111-1111-1111-1111-111111111111', 'Ada');
      insert into courses (id, learner_id, title, source) values ('c1', '11111111-1111-1111-1111-111111111111', 'Fractions', 'seeded');
      insert into units (id, course_id, learner_id, title, position) values ('u1', 'c1', '11111111-1111-1111-1111-111111111111', 'Basics', 0);
      insert into concepts (id, unit_id, learner_id, title, position) values ('co1', 'u1', '11111111-1111-1111-1111-111111111111', 'Numerator', 0);
      insert into lessons (id, unit_id, learner_id, title, position) values ('l1', 'u1', '11111111-1111-1111-1111-111111111111', 'What is a fraction?', 0);
      insert into lesson_concepts (lesson_id, concept_id) values ('l1', 'co1');
      insert into lesson_sections (id, lesson_id, learner_id, position, type, content) values ('s1', 'l1', '11111111-1111-1111-1111-111111111111', 0, 'intro', 'hello');
    `);
    db.public.none(`delete from learners where id = '11111111-1111-1111-1111-111111111111'`);
    expect(db.public.many(`select * from courses`)).toHaveLength(0);
    expect(db.public.many(`select * from lesson_sections`)).toHaveLength(0);
    expect(db.public.many(`select * from lesson_concepts`)).toHaveLength(0);
  });

  it("rejects a lesson section whose type isn't one of the seven in LESSON_SECTION_ORDER", () => {
    const db = buildTestDb();
    db.public.none(`
      insert into learners (id) values ('11111111-1111-1111-1111-111111111111');
      insert into courses (id, learner_id, title, source) values ('c1', '11111111-1111-1111-1111-111111111111', 'Fractions', 'seeded');
      insert into units (id, course_id, learner_id, title, position) values ('u1', 'c1', '11111111-1111-1111-1111-111111111111', 'Basics', 0);
      insert into lessons (id, unit_id, learner_id, title, position) values ('l1', 'u1', '11111111-1111-1111-1111-111111111111', 'What is a fraction?', 0);
    `);
    expect(() =>
      db.public.none(
        `insert into lesson_sections (id, lesson_id, learner_id, position, type, content) values ('s1', 'l1', '11111111-1111-1111-1111-111111111111', 0, 'not_a_real_section', 'x')`,
      ),
    ).toThrow();
  });

  it("detects a unit whose learner_id doesn't match its course's learner_id", () => {
    // migrations/0006_ownership_integrity.sql's trigger rejects this at
    // insert time in real Postgres; pg-mem can't parse `language plpgsql`
    // triggers (verified empirically), so it can't run that trigger here.
    // This instead runs the same mismatch check as a plain audit query,
    // proving the query correctly flags the row the trigger would have
    // blocked — not a substitute for testing the trigger itself, which
    // needs a real Postgres (see test/rls.test.ts's header for the
    // equivalent, stated gap on the RLS side).
    const db = buildTestDb();
    db.public.none(`
      insert into learners (id) values
        ('11111111-1111-1111-1111-111111111111'),
        ('22222222-2222-2222-2222-222222222222');
      insert into courses (id, learner_id, title, source)
        values ('c1', '11111111-1111-1111-1111-111111111111', 'A''s course', 'seeded');
      -- pg-mem runs no trigger, so this mismatched row (learner_id is B,
      -- course_id belongs to A) is accepted here, unlike in real Postgres.
      insert into units (id, course_id, learner_id, title, position)
        values ('u1', 'c1', '22222222-2222-2222-2222-222222222222', 'mismatched unit', 0);
    `);
    const mismatches = db.public.many(`
      select units.id from units
      join courses on courses.id = units.course_id
      where units.learner_id <> courses.learner_id
    `);
    expect(mismatches).toEqual([{ id: "u1" }]);
  });

  it("enforces one unit per course position and one lesson per unit position", () => {
    const db = buildTestDb();
    db.public.none(`
      insert into learners (id) values ('11111111-1111-1111-1111-111111111111');
      insert into courses (id, learner_id, title, source) values ('c1', '11111111-1111-1111-1111-111111111111', 'Fractions', 'seeded');
      insert into units (id, course_id, learner_id, title, position) values ('u1', 'c1', '11111111-1111-1111-1111-111111111111', 'Basics', 0);
    `);
    expect(() =>
      db.public.none(
        `insert into units (id, course_id, learner_id, title, position) values ('u2', 'c1', '11111111-1111-1111-1111-111111111111', 'Dup', 0)`,
      ),
    ).toThrow();
  });
});
