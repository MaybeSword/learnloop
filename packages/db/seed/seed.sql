-- Deterministic seed data: one learner and the "Understanding Fractions"
-- course from packages/schema/fixtures/course.valid.json, reproduced here
-- as rows. Safe to re-run: every insert is idempotent.
insert into learners (id, display_name)
values ('00000000-0000-0000-0000-000000000001', 'Seed Learner')
on conflict (id) do nothing;

insert into courses (id, learner_id, title, description, source)
values (
  'course-fractions',
  '00000000-0000-0000-0000-000000000001',
  'Understanding Fractions',
  'A short course on fractions for beginners.',
  'seeded'
)
on conflict (id) do nothing;

insert into units (id, course_id, learner_id, title, position)
values (
  'unit-basics',
  'course-fractions',
  '00000000-0000-0000-0000-000000000001',
  'Fraction basics',
  0
)
on conflict (id) do nothing;

insert into concepts (id, unit_id, learner_id, title, position)
values
  ('concept-numerator-denominator', 'unit-basics', '00000000-0000-0000-0000-000000000001', 'Numerator and denominator', 0),
  ('concept-equivalent-fractions', 'unit-basics', '00000000-0000-0000-0000-000000000001', 'Equivalent fractions', 1)
on conflict (id) do nothing;

insert into lessons (id, unit_id, learner_id, title, position)
values
  ('lesson-what-is-a-fraction', 'unit-basics', '00000000-0000-0000-0000-000000000001', 'What is a fraction?', 0),
  ('lesson-equivalent-fractions', 'unit-basics', '00000000-0000-0000-0000-000000000001', 'Equivalent fractions', 1)
on conflict (id) do nothing;

insert into lesson_concepts (lesson_id, concept_id)
values
  ('lesson-what-is-a-fraction', 'concept-numerator-denominator'),
  ('lesson-equivalent-fractions', 'concept-equivalent-fractions')
on conflict do nothing;

-- Minimal teachable body for the first lesson: one section of each required
-- type, satisfying the lesson-flow invariant from packages/schema/lesson.ts.
insert into lesson_sections (id, lesson_id, learner_id, position, type, content, exercises)
values
  ('section-wiaf-intro', 'lesson-what-is-a-fraction', '00000000-0000-0000-0000-000000000001', 0, 'intro',
    'A fraction describes a part of a whole.', null),
  ('section-wiaf-why', 'lesson-what-is-a-fraction', '00000000-0000-0000-0000-000000000001', 1, 'why_it_matters',
    'Fractions show up anywhere a whole is split into equal parts: pizza slices, time, money.', null),
  ('section-wiaf-example', 'lesson-what-is-a-fraction', '00000000-0000-0000-0000-000000000001', 2, 'example',
    'If a pizza has 8 slices and you eat 3, you ate 3/8 of the pizza.', null),
  ('section-wiaf-guided', 'lesson-what-is-a-fraction', '00000000-0000-0000-0000-000000000001', 3, 'guided_practice',
    null, '[{"id":"ex-wiaf-guided-1","type":"true_false","prompt":"In 3/8, 8 is the denominator.","statement":"In 3/8, 8 is the denominator.","correctAnswer":true}]'),
  ('section-wiaf-test', 'lesson-what-is-a-fraction', '00000000-0000-0000-0000-000000000001', 4, 'test',
    null, '[{"id":"ex-wiaf-test-1","type":"mcq","prompt":"What does the numerator represent?","options":[{"id":"a","text":"The number of equal parts in the whole"},{"id":"b","text":"The number of parts you have"}],"correctOptionId":"b"}]'),
  ('section-wiaf-feedback', 'lesson-what-is-a-fraction', '00000000-0000-0000-0000-000000000001', 5, 'feedback',
    'Nice work: the numerator counts the parts you have, the denominator counts the parts in the whole.', null)
on conflict (id) do nothing;
