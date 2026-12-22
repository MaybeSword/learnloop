# Local lesson API

Mount the default Fetch handler once per trusted local session. It trusts learner IDs
and keeps data in memory. Pass a shared Map as `states` to createApi to retain
state across handler instances. Durable storage and authentication belong to the host.

- POST /courses matches a seed slug, ID, title or title fragment. With no seed
  catalog installed, the content package's fractions fixture is available.
- POST /lessons/next runs generationJob inline. Pass a ContentProvider to
  createApi and select its preferredSource on creation to generate from a
  seed outline. A 204 means nothing is currently due or unseen in this unit.
- POST /responses accepts option or choice IDs, booleans, numbers, strings,
  ordered ID arrays or objects keyed by blank, pair, label or question ID.
  Matching values are right-hand text. Flashcards accept recall booleans or
  back text. Free text uses minimum length. Code completion returns 422.
  Each scored answer schedules its lesson concept.
- GET /reviews/today?learnerId=student returns overdue and currently due
  concepts in due order.

See @learnloop/schema for request bodies and test/routes.test.ts for examples.
