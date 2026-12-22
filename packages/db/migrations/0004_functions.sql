-- LearnLoop: the single predicate every RLS policy below is built from.
-- In Supabase, auth.uid() is the authenticated user's id; a learner's row
-- id equals their auth.uid(). Keeping this behind one function means every
-- policy reads identically and the test harness (test/rls.test.ts) can swap
-- in a stub implementation without the policy SQL itself changing.
create or replace function current_learner_id() returns uuid
language sql stable as $$
  select auth.uid();
$$;
