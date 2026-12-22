# Plinth — Product Requirements (short)

## Purpose
An open-source, local-first learning app that teaches a concept properly
before testing it, then brings it back with spaced repetition so it sticks.
No gimmicks, no guilt-trip streaks, no AI trivia dumped without a check.

## Scope
- Lessons follow one fixed rule: `intro -> why_it_matters -> example ->
  guided_practice -> test`. A learner can only "test out" of a lesson when
  every concept it covers already has strong, current FSRS evidence.
- Content comes from two providers: hand-seeded lessons (trusted, reviewed)
  and template-generated lessons backed by retrieval (OpenStax, Wikipedia)
  plus an LLM (Ollama or an OpenAI-compatible endpoint), validated against
  the shared lesson schema before it ever reaches a learner.
- Review scheduling uses `ts-fsrs` per concept; `packages/learner` scores
  each review, tracks mastery, and decides what's next: overdue review,
  then unseen concepts in curriculum order.
- Data is owned per learner end-to-end: every table carries a denormalized
  `learner_id` enforced by RLS and an ownership-integrity trigger, so a
  learner's rows are only ever visible to that learner.
- Platforms: a mobile app and a web app share the same core packages
  (schema, content, learner, db).

## Mechanics borrowed
- Teach-before-test lesson structure (own sequencing, not copied from any
  specific competitor).
- FSRS spaced repetition for retention scheduling (via `ts-fsrs`), the same
  algorithm family used by modern flashcard tools, applied here per concept
  rather than per card.
- Prerequisite/knowledge-graph style concept linking for "test out" logic.

## Excluded
- No money: no subscriptions, credits, paywalls, tiers, or payouts anywhere
  in the schema or product. This is a hard constraint, not a phase-2 item.
- No social/competitive layer (leaderboards, streak-shaming) in this scope.
- No gamified mascot rewards tied to spending.

## Brand
**Plinth.** A plinth is the solid, level base beneath a column — it
directly encodes the app's one fixed rule (foundation before anything is
built on top) and reads as calm, durable, and trustworthy rather than
gamified. Picked over Dowel (stronger for the knowledge graph, weaker for
the core teach-before-test pitch) and Furl (broadest casual appeal, but a
softer metaphor for the app's actual mechanic). Mascot: Cobb, a small stone
turtle with a three-block shell mirroring Learn -> Practice -> Retain.
Full rationale and visual direction: `docs/research/brand-options.md`.
