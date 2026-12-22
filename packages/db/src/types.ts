/**
 * Row types for every table in migrations/. Hand-written to mirror the DDL,
 * because generating them needs a live Postgres (`supabase gen types
 * typescript` or an introspection query), and none is reachable in this
 * sandbox. Re-generate from a real database once one exists, and keep this
 * file and migrations/0002_tables.sql in sync by hand until then.
 */
import type { CourseSource } from "@learnloop/schema";

export type LessonSectionTypeRow =
  | "intro"
  | "why_it_matters"
  | "example"
  | "guided_practice"
  | "test"
  | "feedback"
  | "application";

export type LearnerEventTypeRow =
  | "exercise_answered"
  | "lesson_started"
  | "lesson_completed"
  | "concept_reviewed"
  | "streak_extended";

export interface LearnerRow {
  id: string;
  display_name: string | null;
  settings: Record<string, unknown>;
  created_at: string;
}

export interface CourseRow {
  id: string;
  learner_id: string;
  title: string;
  description: string | null;
  source: CourseSource;
  created_at: string;
}

export interface UnitRow {
  id: string;
  course_id: string;
  learner_id: string;
  title: string;
  description: string | null;
  position: number;
}

export interface ConceptRow {
  id: string;
  unit_id: string;
  learner_id: string;
  title: string;
  summary: string | null;
  position: number;
}

export interface LessonRow {
  id: string;
  unit_id: string;
  learner_id: string;
  title: string;
  position: number;
}

export interface LessonConceptRow {
  lesson_id: string;
  concept_id: string;
}

export interface LessonSectionRow {
  id: string;
  lesson_id: string;
  learner_id: string;
  position: number;
  type: LessonSectionTypeRow;
  content: string | null;
  /** The ExerciseSchema[] union from @learnloop/schema, stored verbatim. */
  exercises: unknown;
}

export interface LearnerEventRow {
  id: string;
  learner_id: string;
  type: LearnerEventTypeRow;
  occurred_at: string;
  payload: Record<string, unknown>;
}

export interface ConceptReviewStateRow {
  learner_id: string;
  concept_id: string;
  due_at: string;
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  last_grade: 0 | 1 | 2 | 3 | null;
  updated_at: string;
}

export interface StreakRow {
  learner_id: string;
  current_length: number;
  last_extended_at: string | null;
}

export interface Database {
  learners: LearnerRow;
  courses: CourseRow;
  units: UnitRow;
  concepts: ConceptRow;
  lessons: LessonRow;
  lesson_concepts: LessonConceptRow;
  lesson_sections: LessonSectionRow;
  learner_events: LearnerEventRow;
  concept_review_state: ConceptReviewStateRow;
  streaks: StreakRow;
}
