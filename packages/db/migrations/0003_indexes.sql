-- LearnLoop: indexes. Every learner-scoped table gets a learner_id index
-- since that column drives both normal access patterns and RLS filtering.

create index if not exists idx_courses_learner on courses (learner_id);
create index if not exists idx_units_course on units (course_id);
create index if not exists idx_units_learner on units (learner_id);
create index if not exists idx_concepts_unit on concepts (unit_id);
create index if not exists idx_concepts_learner on concepts (learner_id);
create index if not exists idx_lessons_unit on lessons (unit_id);
create index if not exists idx_lessons_learner on lessons (learner_id);
create index if not exists idx_lesson_concepts_concept on lesson_concepts (concept_id);
create index if not exists idx_lesson_sections_lesson on lesson_sections (lesson_id);
create index if not exists idx_lesson_sections_learner on lesson_sections (learner_id);
create index if not exists idx_learner_events_learner_time on learner_events (learner_id, occurred_at desc);
create index if not exists idx_concept_review_state_due on concept_review_state (learner_id, due_at);
