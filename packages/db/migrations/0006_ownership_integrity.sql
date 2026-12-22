-- Enforces that the denormalized learner_id on every descendant of a course
-- actually matches its parent's learner_id, so the flat RLS predicate
-- (learner_id = current_learner_id(), see migrations/0005_rls.sql) can
-- never be fooled by inserting e.g. a unit with learner_id = A but
-- course_id pointing at a course owned by B. Without this, A could attach
-- rows to B's course tree that A alone can see/edit through RLS, silently
-- corrupting B's data.

create function enforce_units_learner() returns trigger
language plpgsql as $$
declare
  course_learner uuid;
begin
  select learner_id into course_learner from courses where id = new.course_id;
  if course_learner is null or course_learner <> new.learner_id then
    raise exception 'units.learner_id (%) must match courses.learner_id for course_id %', new.learner_id, new.course_id;
  end if;
  return new;
end;
$$;

create trigger units_learner_matches_course
  before insert or update on units
  for each row execute function enforce_units_learner();

create function enforce_concepts_learner() returns trigger
language plpgsql as $$
declare
  unit_learner uuid;
begin
  select learner_id into unit_learner from units where id = new.unit_id;
  if unit_learner is null or unit_learner <> new.learner_id then
    raise exception 'concepts.learner_id (%) must match units.learner_id for unit_id %', new.learner_id, new.unit_id;
  end if;
  return new;
end;
$$;

create trigger concepts_learner_matches_unit
  before insert or update on concepts
  for each row execute function enforce_concepts_learner();

create function enforce_lessons_learner() returns trigger
language plpgsql as $$
declare
  unit_learner uuid;
begin
  select learner_id into unit_learner from units where id = new.unit_id;
  if unit_learner is null or unit_learner <> new.learner_id then
    raise exception 'lessons.learner_id (%) must match units.learner_id for unit_id %', new.learner_id, new.unit_id;
  end if;
  return new;
end;
$$;

create trigger lessons_learner_matches_unit
  before insert or update on lessons
  for each row execute function enforce_lessons_learner();

create function enforce_lesson_sections_learner() returns trigger
language plpgsql as $$
declare
  lesson_learner uuid;
begin
  select learner_id into lesson_learner from lessons where id = new.lesson_id;
  if lesson_learner is null or lesson_learner <> new.learner_id then
    raise exception 'lesson_sections.learner_id (%) must match lessons.learner_id for lesson_id %', new.learner_id, new.lesson_id;
  end if;
  return new;
end;
$$;

create trigger lesson_sections_learner_matches_lesson
  before insert or update on lesson_sections
  for each row execute function enforce_lesson_sections_learner();

-- lesson_concepts has no learner_id column of its own; both sides of the
-- pair must belong to the same learner, or a lesson of one learner could be
-- tagged as teaching a concept owned by another.
create function enforce_lesson_concepts_same_learner() returns trigger
language plpgsql as $$
declare
  lesson_learner uuid;
  concept_learner uuid;
begin
  select learner_id into lesson_learner from lessons where id = new.lesson_id;
  select learner_id into concept_learner from concepts where id = new.concept_id;
  if lesson_learner is null or concept_learner is null or lesson_learner <> concept_learner then
    raise exception 'lesson_concepts: lesson % and concept % belong to different learners', new.lesson_id, new.concept_id;
  end if;
  return new;
end;
$$;

create trigger lesson_concepts_same_learner
  before insert or update on lesson_concepts
  for each row execute function enforce_lesson_concepts_same_learner();
