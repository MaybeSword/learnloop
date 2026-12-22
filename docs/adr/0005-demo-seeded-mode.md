# 0005: Demo / seeded mode

## Status
Accepted

## Context
New users, CI, and anyone without a local model or Postgres running should still be able to see
the whole product work end to end.

## Decision
- `content/seed` ships 3-5 complete, open-licensed courses covering every exercise type, stored as
  JSON that validates against `packages/schema`.
- The `seeded` `ContentProvider` reads these directly, needing no model and no network.
- Anything generated only for demo purposes (e.g. placeholder avatars, sample data) is visibly
  labeled as such in the UI; it is never presented as if it were the learner's real progress.

## Consequences
- `packages/schema` fixtures double as the contract seeded content must satisfy.
- E2E tests (Wave 2+) can run fully offline against seeded mode.
