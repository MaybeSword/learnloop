# Progress log

## Summary (Wave 5 done, all gates green on main)

**Works (on main):** monorepo (pnpm + Turborepo, TS strict, Vitest, ESLint, Prettier, CI file not pushed); Zod schema with 14 exercise types and the teach-before-test lesson invariant; Postgres schema + RLS + ownership triggers (pg-mem tests); ContentProvider with seeded, template, Ollama and openai-compatible modes; FSRS learner logic (100% coverage); Expo mobile flow onboarding -> roadmap -> lesson -> completion with persistence; seeded API routes; lesson and advanced exercise renderers; tutor, ingestion with verified citations, accuracy checks, adaptive placement; engagement, course library, static web companion, cross-course graph; deployment and backlog docs.

**Tested:** `pnpm -w test` 19/19 tasks, `pnpm -w lint` 13/13 tasks (last run on main).

**Not proven:**
- Accuracy eval ran in MOCKED mode only (no live Ollama). docs/eval.md says so. No live gemma3:4b result exists.
- The e2e test (e2e/) simulates screens with Vitest over the store; it does not drive a real UI. The web app is a static companion, not a full UI.
- RLS and triggers were tested in pg-mem, not a real Postgres.
- Wave 4 engage/web fixes and Wave 5 were gated but not re-reviewed by a second model.
- Mobile and web UIs have not been run on a simulator or browser.

**Open:**
- Run the accuracy eval against live gemma3:4b and re-check docs/eval.md.
- Smoke-test db migrations and RLS on a real Postgres.
- Remove the 22 leftover worktrees under ~/Desktop/Developer/learnloop-wt and the w*/ branches (auto mode blocked cleanup).
- Brand: Plinth picked in docs/prd.md; trademark and domain clearance still open.

---

2026-12-22 12:06 | W0 | w0-contracts | claude | launch | scaffold + schema
2026-12-22 12:12 | W0 | w0-contracts | claude | done+merged | gate pass (18 schema tests, lint clean)
2026-12-22 12:12 | W1 | w1-db | launch | batch A
2026-12-22 12:12 | W1 | w1-content | launch | batch A
2026-12-22 12:12 | W1 | w1-learner | launch | batch A
2026-12-22 12:12 | W1 | w1-research | launch | batch A
2026-12-22 12:34 | W1 | all | claude/codex/gemini | merged+gate pass | test 11/11, lint 9/9; brand Plinth; w1 worktrees and branches not removed (auto-mode blocked cleanup)
2026-12-22 12:52 | W2 | lesson-engine,mobile,api,e2e | claude,claude,codex,codex | merged+gate pass | test 14/14 lint 10/10; e2e is simulated (vitest over store, no UI, web is placeholder); mobile skip-credit bug fixed in review
2026-12-22 13:13 | W3 | tutor,ingest,accuracy,adaptive,exercises | claude,codex,claude,claude,gemini | merged+gate pass | test 15/15 lint 10/10; eval MOCKED (no live Ollama), not a live result
2026-12-22 13:26 | W4 | engage,library,web | claude,codex,gemini | merged+gate pass | test 17/17, lint 12/12, web tsc clean; engage/web fixes not re-reviewed
2026-12-22 13:32 | W5 | graph,docs | claude,gemini | merged+gate pass | test 19/19 lint 13/13; graph and docs not separately reviewed
