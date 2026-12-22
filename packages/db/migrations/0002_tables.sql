-- LearnLoop: core schema. Mirrors packages/schema (course tree, lessons,
-- exercises, learner events) plus FSRS review state. No commercial tables
-- (billing, subscriptions, credits, tiers) exist anywhere in this schema.

-- One row per authenticated learner. In Supabase, learners.id == auth.users.id.
create table if not exists learners (
  id uuid primary key default gen_random_uuid(),
  display_name text,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create type course_source as enum ('seeded', 'template', 'ollama', 'openai_compatible');

-- Course tree: course > unit > concept, and course > unit > lesson.
-- `learner_id` is denormalized onto every descendant table (not just the
-- direct parent) so that RLS policies stay a single flat predicate
-- (`learner_id = current_learner_id()`) instead of a deep EXISTS join chain.
create table if not exists courses (
  id text primary key,
  learner_id uuid not null references learners(id) on delete cascade,
  title text not null,
  description text,
  source course_source not null,
  created_at timestamptz not null default now()
);

create table if not exists units (
  id text primary key,
  course_id text not null references courses(id) on delete cascade,
  learner_id uuid not null references learners(id) on delete cascade,
  title text not null,
  description text,
  position integer not null,
  unique (course_id, position)
);

create table if not exists concepts (
  id text primary key,
  unit_id text not null references units(id) on delete cascade,
  learner_id uuid not null references learners(id) on delete cascade,
  title text not null,
  summary text,
  position integer not null,
  unique (unit_id, position)
);

create table if not exists lessons (
  id text primary key,
  unit_id text not null references units(id) on delete cascade,
  learner_id uuid not null references learners(id) on delete cascade,
  title text not null,
  position integer not null,
  unique (unit_id, position)
);

-- LessonRef.conceptIds: each lesson teaches one or more concepts.
create table if not exists lesson_concepts (
  lesson_id text not null references lessons(id) on delete cascade,
  concept_id text not null references concepts(id) on delete cascade,
  primary key (lesson_id, concept_id)
);

create type lesson_section_type as enum (
  'intro', 'why_it_matters', 'example', 'guided_practice', 'test', 'feedback', 'application'
);

-- The full teachable Lesson body (lesson.ts): an ordered list of sections.
-- `exercises` holds the ExerciseSchema union verbatim as jsonb; exercise
-- shape is owned by packages/schema, not duplicated here as columns.
create table if not exists lesson_sections (
  id text primary key,
  lesson_id text not null references lessons(id) on delete cascade,
  learner_id uuid not null references learners(id) on delete cascade,
  position integer not null,
  type lesson_section_type not null,
  content text,
  exercises jsonb,
  unique (lesson_id, position)
);

create type learner_event_type as enum (
  'exercise_answered', 'lesson_started', 'lesson_completed', 'concept_reviewed', 'streak_extended'
);

-- Mirrors LearnerEventSchema (events.ts). `payload` holds the fields
-- specific to each event type (exerciseId/correct, score, grade, ...).
create table if not exists learner_events (
  id text primary key,
  learner_id uuid not null references learners(id) on delete cascade,
  type learner_event_type not null,
  occurred_at timestamptz not null,
  payload jsonb not null default '{}'::jsonb
);

-- FSRS state per (learner, concept) for packages/learner's scheduler.
create table if not exists concept_review_state (
  learner_id uuid not null references learners(id) on delete cascade,
  concept_id text not null references concepts(id) on delete cascade,
  due_at timestamptz not null default now(),
  stability double precision not null default 0,
  difficulty double precision not null default 0,
  reps integer not null default 0,
  lapses integer not null default 0,
  last_grade smallint check (last_grade is null or last_grade between 0 and 3),
  updated_at timestamptz not null default now(),
  primary key (learner_id, concept_id)
);

-- Streak is the only free, non-monetary engagement counter in Wave 1.
create table if not exists streaks (
  learner_id uuid primary key references learners(id) on delete cascade,
  current_length integer not null default 0,
  last_extended_at timestamptz
);
