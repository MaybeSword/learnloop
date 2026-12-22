/**
 * Single source of truth for which tables are learner-scoped and what
 * column they're scoped by. migrations/0005_rls.sql is generated from this
 * (scripts/generate-rls.ts) and test/rls.test.ts builds its pg-mem
 * equivalent views from it too, so the policy that ships and the policy
 * under test can never drift apart.
 */
export interface LearnerScopedTable {
  table: string;
  /** Column holding the owning learner's id. */
  learnerColumn: string;
}

export const LEARNER_SCOPED_TABLES: readonly LearnerScopedTable[] = [
  { table: "learners", learnerColumn: "id" },
  { table: "courses", learnerColumn: "learner_id" },
  { table: "units", learnerColumn: "learner_id" },
  { table: "concepts", learnerColumn: "learner_id" },
  { table: "lessons", learnerColumn: "learner_id" },
  { table: "lesson_sections", learnerColumn: "learner_id" },
  { table: "learner_events", learnerColumn: "learner_id" },
  { table: "concept_review_state", learnerColumn: "learner_id" },
  { table: "streaks", learnerColumn: "learner_id" },
] as const;

/**
 * lesson_concepts has no learner_id of its own (it's a pure join table
 * between lessons and concepts, both already learner-scoped), so its
 * policy goes through lessons instead of a flat column.
 */
export const LESSON_CONCEPTS_POLICY = {
  table: "lesson_concepts",
  // Checked on both sides: migrations/0006_ownership_integrity.sql's trigger
  // guarantees lesson_id and concept_id already share a learner, but the
  // policy doesn't rely on that alone — it reverifies both legs itself, so
  // a bypassed or missing trigger can't turn into an RLS bypass too.
  usingSql: (currentLearnerIdExpr: string) =>
    `exists (select 1 from lessons l where l.id = lesson_concepts.lesson_id and l.learner_id = ${currentLearnerIdExpr})` +
    ` and exists (select 1 from concepts c where c.id = lesson_concepts.concept_id and c.learner_id = ${currentLearnerIdExpr})`,
};

export function policyUsingSql(t: LearnerScopedTable, currentLearnerIdExpr: string): string {
  return `${t.table}.${t.learnerColumn} = ${currentLearnerIdExpr}`;
}
