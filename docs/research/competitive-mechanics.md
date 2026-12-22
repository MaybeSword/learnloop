# Competitive Mechanics Analysis

Analysis of six learning products strictly at the **mechanics** level: core learning loop, retention engine, feedback model, content generation, and pedagogical trade-offs. No branding, art, copy, or screen designs are carried over.

> **Product disambiguation:** *Tomo* refers to **Tomo: Level Up Your Knowledge** (`heytomo.app`, an AI micro-learning course generator), *not* unrelated apps named "Tomo AI" that focus on iMessage/SMS accountability coaching.

## Summary matrix

| Product | Primary paradigm | Content source | Retention engine | Assessment & feedback | Strength to learn from | Core weakness |
|---|---|---|---|---|---|---|
| **Tomo** | On-demand micro-courses | AI-generated on prompt + community library | Streaks, XP, hearts, leagues | Quick quizzes, hints, mini-lessons, selectable tone personas | Zero-friction topic-to-course; playful persona framing | Unverified on-the-fly AI facts; heart/paywall friction; shallow depth |
| **Duolingo** | Habit-driven operant conditioning | Curated paths + growing AI generation | Streaks, streak freeze, XP multipliers, leagues, push nudges | Short varied drills, instant right/wrong feedback, progressive path | Low activation energy; daily ritual; varied bite-sized interactions | Hearts punish mistakes; game loops eclipse learning; thin grammar explanations |
| **Brilliant** | Interactive visual discovery | Hand-crafted STEM modules | Daily streak nudges, short visual sessions | Interactive manipulation, step-by-step hints, guided discovery | Intuition before formalism; tactile problem-solving | Narrow STEM scope; skips rigorous derivations; shallow standalone depth |
| **Anki** | Explicit spaced repetition (SRS) | User-authored or community shared decks | SM-2 / FSRS memory scheduling | Self-graded active recall (`Again / Hard / Good / Easy`) | Gold-standard long-term retention; open format; offline-first | Zero teaching step; steep setup curve; poor mobile authoring |
| **NotebookLM** | Source-grounded sensemaking | User-uploaded PDFs, docs, URLs, notes | None (session/research tool) | Citations tied to passages; study guides, flashcards, audio overviews | Strict source grounding; clickable citations; multi-source synthesis | No retention scheduler; single noisy thread; weak cross-doc reasoning |
| **Khan Academy** | Scaffolded mastery curriculum | Curated videos, articles, structured exercises | Course/unit mastery percentages & badges | Sequential problem sets, worked hints, unit tests | Free rigor; clear prerequisite trees; mastery progression | Passive video pacing; punishing mastery drops; rigid reset/grading rules |

---

## Per-product mechanics breakdown

### 1. Tomo (`heytomo.app`)
- **Core loop:** User enters any subject -> AI generates a multi-section course map in ~1–3 minutes -> user plays 5-minute bite-sized levels with quick quizzes and instant feedback.
- **Standout mechanics:**
  - *Prompt-to-syllabus* removes the blank-slate problem that plagues Anki and open-ended chat tutors.
  - *Selectable teaching personalities* (e.g., straightforward expert, ELI5, storyteller, playful styles) lower boredom and let learners match tone to mood.
  - *Public community course library* amortizes generation cost and creates instant browsing for curious learners.
  - *Chat-to-course handoff* lets an ad-hoc curiosity become structured practice.
- **Where mechanics break down:**
  - Generating an entire course in a single ungrounded pass amplifies hallucinations, especially for technical subjects.
  - Hearts as a mistake penalty and generation credits/tiers turn curiosity into a meter.

### 2. Duolingo
- **Core loop:** Linear skill path -> 3–5 minute micro-lesson interleaving recognition, production, and review -> XP + streak update -> optional league competition.
- **Standout mechanics:**
  - *Ultra-low session floor:* One short lesson counts for the day, making habit formation realistic during busy weeks.
  - *Streak freeze:* A forgiveness valve prevents a single missed day from destroying months of motivation.
  - *Invisible interleaving:* Old items quietly resurface inside new lessons without forcing the user to manage a deck.
  - *Multi-modal micro-drills:* Rotating tap, match, cloze, and short typing keeps working memory engaged on mobile.
- **Where mechanics break down:**
  - *Hearts/energy gating* punishes legitimate exploration and errors, incentivizing safe guessing instead of risk-taking.
  - *Incentive drift:* Timed XP boosts and league ladders push learners to farm easy review exercises instead of advancing to harder material.
  - *Removed explanations:* Trimming conceptual notes and community Q&A left learners knowing *that* they missed an item without understanding *why*.

### 3. Brilliant
- **Core loop:** Visual intuition prompt -> learner manipulates a diagram or chooses among concrete cases -> immediate feedback reveals the underlying pattern -> formalism follows intuition -> short practice set.
- **Standout mechanics:**
  - *Concrete-before-abstract:* A single interactive example beats three paragraphs of notation when introducing a new mental model.
  - *Tight action-feedback loop:* Feedback appears directly adjacent to the manipulated object instead of inside a detached banner.
  - *Low-text scannability:* Each screen teaches exactly one micro-idea before asking the learner to act.
- **Where mechanics break down:**
  - Too little deliberate repetition means intuition feels vivid during the session but fades within days.
  - Avoiding derivations and unguided problems leaves learners underprepared for paper-and-pencil or open-ended work.

### 4. Anki
- **Core loop:** Present front cue -> learner attempts silent recall -> reveal back -> self-rate recall ease -> scheduler (SM-2 or **FSRS**) computes the next optimal review interval.
- **Standout mechanics:**
  - *FSRS mathematical scheduling:* Explicitly models stability, difficulty, and retrievability to minimize total review minutes for a target retention rate.
  - *User ownership & offline-first:* Open deck packages work entirely offline, with zero vendor lock-in or paywall gating.
  - *Leech detection:* Surfacing cards a learner repeatedly forgets signals *bad framing or missing understanding* rather than laziness.
- **Where mechanics break down:**
  - *Test-without-teach:* Reviewing a card for a concept you never understood just rehearses confusion.
  - *Authoring tax:* Building good atomic cards takes real skill; mobile authoring is tedious.
  - *Configuration cliff:* Raw algorithm parameters intimidate non-power-users; defaults should just work.

### 5. NotebookLM
- **Core loop:** Import trusted sources -> ask questions or generate structured artifacts (summaries, study guides, flashcards, dialogue audio) -> click inline citations to inspect the exact source span.
- **Standout mechanics:**
  - *Closed-world grounding:* Constraining answers to supplied sources sharply reduces confident fabrication and builds learner trust.
  - *Inline verifiable citations:* Learners can audit any claim in one tap rather than taking the AI's word for it.
  - *Multi-artifact projection:* One source corpus yields summaries, outlines, Q&A, and review cards without re-uploading.
- **Where mechanics break down:**
  - Good at *comprehension*, weak at *retention*—no spaced-repetition scheduler brings key facts back over weeks.
  - Single long chat thread turns chaotic as study scope grows.
  - Silent truncation of huge files creates false confidence that the whole document was covered.

### 6. Khan Academy
- **Core loop:** Diagnostic/course placement -> short conceptual lesson (video/article) -> scaffolded practice set -> hint ladder on demand -> unit quiz/test -> mastery level progression.
- **Standout mechanics:**
  - *True mastery progression:* Separating "seen," "familiar," "proficient," and "mastered" gives honest competence signals without forcing arbitrary streak panic.
  - *Graduated hint ladders:* Revealing one step at a time helps learners unstick themselves before giving away the answer.
  - *Test-out / placement:* Letting learners skip already-known units respects their time and prevents boredom.
  - *Prerequisite transparency:* Mapping how units build on each other clarifies *why* a topic matters now.
- **Where mechanics break down:**
  - Dropping overall mastery percentages on a single careless slip creates avoidable anxiety.
  - Strict symbolic/formatting checks penalize typos the same as conceptual errors.
  - Missing mid-quiz reset makes practicing after an early mistake frustrating.

---

## Strategic map: Borrow vs. Adapt vs. Reject

| Mechanic | Source inspiration | Decision | How it maps to our architecture |
|---|---|---|---|
| Topic-to-course structure | Tomo | **Adapt** | Generate one lesson/concept per call grounded in retrieved sources (Wikipedia/OpenStax/Wikibooks/user docs), never a whole course in one ungrounded prompt (`packages/ai`, ADR 0002). |
| Teaching personalities (9 tones) | Tomo | **Adapt** | Wave 3: tone/analogy layer only — personalities *never* alter facts, answer keys, or citations. |
| Community course library | Tomo, Anki | **Borrow** | Wave 4: open-licensed JSON export/import, public course index, remixing, and community accuracy reports. |
| 5-minute sessions & daily goal | Duolingo, Tomo | **Borrow** | Short lesson slices with clear completion points; low friction daily floor. |
| Streak freeze & gentle nudges | Duolingo | **Adapt** | Wave 4: generous streak freezes and local-only notifications with zero guilt-trip messaging. |
| Leagues & friend challenges | Duolingo | **Adapt** | Wave 4: strictly **opt-in**, privacy-respecting, rewarding consistency/mastery rather than raw XP grinding. |
| Visual/interactive discovery | Brilliant | **Adapt** | Use `diagram`, `ordering`, `matching`, and `scenario` exercises alongside concrete `example` sections before `test` (`packages/schema`). |
| FSRS spaced repetition | Anki | **Borrow** | `packages/learner` (`ts-fsrs`) with sensible zero-config defaults, automatic leech surfacing (offer a re-teach instead of another failed card). |
| Source grounding & inline citations | NotebookLM | **Borrow** | Wave 1 retrieval + Wave 3 pgvector ingestion; explicit **"sourced" vs. "generated"** badges and uncertainty disclosure; never fabricate a citation. |
| Teach-before-test invariant | Khan Academy, Brilliant | **Borrow** | Enforced in code via [lesson.ts](../../packages/schema/src/lesson.ts): `intro -> why_it_matters -> example -> guided_practice -> test -> feedback -> application`. |
| Graduated hints & test-out | Khan Academy | **Borrow** | Optional `hint` on all 14 exercise types; diagnostic placement & test-out in `packages/learner` + Wave 3. |
| Hearts / energy / lives gating | Duolingo, Tomo | **Reject** | Mistakes are data, not currency. Learners must never be locked out of practicing. |
| Subscriptions, trials, credits, ads | Duolingo, Brilliant, Tomo | **Reject** | MIT open-source, free, self-hostable, zero billing or paywalls. |
| Unbounded single-thread chat | NotebookLM | **Reject** | Scope the Wave 3 in-lesson tutor directly to the active lesson/concept with 6 focused quick actions. |
| Punishing mastery drops / no reset | Khan Academy | **Reject** | Separate decay/review due state (FSRS retrievability) from historical mastery milestones; allow clean retry and typo grace checks. |
| Forced AI dependency / no offline | Tomo, NotebookLM | **Reject** | ADR 0005: seeded courses + template exercises + FSRS run 100% offline with no model. |
