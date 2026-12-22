# Public Review Complaints Digest

Recurring user complaints synthesized from public discussions and store listings (Apple App Store, Google Play, Reddit communities such as `r/duolingo`, `r/Anki`, `r/medicalschoolanki`, `r/notebooklm`, `r/learnmath`, `r/PhysicsStudents`, `r/Khan`, `r/ProductivityApps`).

> **Methodology note:** This is a qualitative synthesis of publicly visible themes gathered via web search, not a statistically weighted scrape or exact count of store reviews. Dates and pricing details shift across app updates; treat this as a failure-mode checklist to design against.

## Cross-cutting complaint themes (ranked by frequency & product risk)

1. **Monetization dark patterns & paywall friction** (Duolingo, Brilliant, AnkiMobile, Tomo) — Surprise annual auto-renewals after trials, cancellation friction, ads interrupting learning, hearts locking out free learners, and sticker shock on platform-specific paid apps. *Already eliminated structurally by our MIT, zero-billing, no-ads commitment.*
2. **Punitive mistake loops & harsh grading** (Duolingo, Khan Academy) — Losing hearts or mastery percentages for typos, formatting slips (`<` vs. `≤`), or honest exploration; no mid-quiz reset; anxiety overriding curiosity.
3. **Missing "why" feedback & shallow depth** (Duolingo, Brilliant, Khan Academy) — Right/wrong marks without explaining the learner's specific misconception; visual intuition without rigorous practice; college/advanced learners feeling under-served.
4. **AI accuracy, unverified facts & source leakage** (Tomo, Duolingo, NotebookLM) — Unvetted generated lessons, awkward phrasing or mispronunciations from unreviewed AI output, blending outside web knowledge into "source-only" answers, and silent truncation of large uploaded files.
5. **UX friction, unrequested churn & steep setup** (Anki, NotebookLM, Khan Academy) — Confusing scheduler settings and painful mobile card editing (Anki); single endless chat thread clutter (NotebookLM); disruptive redesigns and broken muscle memory (Duolingo, AnkiMobile); slow or heavy video playback (Khan Academy).
6. **Sync, memory loss, offline & platform gaps** (Anki, Tomo variants) — Sync conflicts overwriting review progress, inconsistent cross-platform parity, mobile-only or iOS-only lock-in, and poor responsiveness when solo-maintainer or automated support falls behind.

---

## Complaints by app

### Tomo (`heytomo.app` — Level Up Your Knowledge)
*Note: Public reviews frequently conflate `heytomo.app` with unrelated "Tomo AI" accountability/habit bots. Only complaints applicable to the learning app are listed first; conflated companion-app patterns are noted separately.*
- **Unvetted AI accuracy:** Reviewers point out that instant AI-generated courses are not independently verified, creating risk for technical, medical, or fast-changing subjects.
- **Indie/longevity uncertainty:** Early community feedback notes natural skepticism about long-term maintenance, update cadence, and bug fixes for a solo-developer app.
- **Credits/tier friction:** While a free tier exists, deeper generation relies on paid Pro/Max tiers or credit-like generation caps.
- *(Separate apps named "Tomo AI" — cautionary lessons for any AI companion):* Context/memory degradation after weeks of use, slow/stalled message delivery, unresponsive support, platform lock-in (iOS/iMessage only), and unexpected detail recall raising privacy unease.

### Duolingo
- **Hearts / energy system:** Broad resentment that minor typos or strict grading end a learning session unless learners pay or grind review hearts.
- **Ad & upsell overload:** Back-to-back ads and aggressive prompts to upgrade dominate recent 1–3 star reviews.
- **Trial-to-annual billing traps:** Frequent complaints about free trials converting to full-year charges without clear notice and rigid no-refund responses.
- **AI quality regression:** Backlash over unnatural sentences, odd translations, and occasional audio/pronunciation errors attributed to heavier AI generation replacing human review.
- **Loss of explanations:** Long-term users miss removed grammar notes and sentence discussion threads that explained *why* an answer was wrong.
- **Gamification eclipsing learning:** League grinding, nerfed XP boost timers, and silly/repetitive sentences feel optimized for engagement metrics rather than real fluency.
- **Disruptive UI churn & weak support:** Frequent layout/path reshuffles break habit flow; automated support fails to resolve bugs or lost streaks.

### Brilliant
- **Unexpected annual billing & cancellation loops:** The single loudest complaint on Reddit—low-cost promos or trials flipping into large upfront yearly charges, with users reporting confusing or glitchy cancellation flows and inflexible refund scripts.
- **Surface-level depth:** STEM students consistently report lessons feel great for intuition or light brain teasers, but skip derivations, jump awkwardly in difficulty, and lack enough raw practice problems for exam mastery.
- **Loss of advanced tracks:** Long-time users criticize hiding or phasing out harder university-level math modules in favor of lighter mainstream STEM puzzles.
- **Supplement, not standalone:** Common consensus is that Brilliant works alongside a textbook or course, not as a complete curriculum.

### Anki (Desktop / AnkiDroid / AnkiMobile)
- **iOS upfront price confusion:** New learners are often surprised that Anki Desktop and AnkiDroid are free while AnkiMobile costs ~$25 upfront (even though veterans defend the one-time fee funding AnkiWeb).
- **Steep learning curve:** Beginners get overwhelmed by deck options, leeches, filtered decks, card templates, and FSRS configuration.
- **Painful mobile authoring:** Reviewing on a phone is beloved, but creating or heavily editing cards on a small screen is widely described as frustrating.
- **Sync conflicts & overwrite panic:** Switching devices without remembering to sync before/after sessions causes scary conflict dialogs and fear of losing progress.
- **Mobile UI/update friction:** Major AnkiMobile redesigns trigger complaints about hidden buttons, clumsy browsing, and temporary breakage of complex shared-deck templates; AnkiDroid sometimes lags behind desktop feature rollouts; mobile copy-paste brings messy HTML.

### NotebookLM
- **One massive chat thread:** All Q&A piles into a single continuous thread per notebook, becoming cluttered and slow during extended projects; no sub-threads or folders.
- **Silent context/size truncation:** Large PDFs or multi-thousand-page textbooks quietly exceed per-source word/size caps, giving users false confidence the AI read the whole file.
- **Outside-web leakage:** Users complain that tighter general-model integration sometimes blends outside knowledge into answers, violating the "strictly from my sources" contract.
- **Usage & source caps:** Sudden throttling of source counts, audio overviews, or deletion quotas frustrates heavy daily learners.
- **Black-box generated media:** Users cannot edit generated audio scripts, correct mispronounced jargon, or tweak a single section without rerolling the whole output.
- **Shallow cross-document reasoning:** Strong at passage lookup, weaker at synthesizing complex multi-step logic, math, or code across many documents.

### Khan Academy
- **Input & typo penalties:** Minor formatting mistakes (e.g., `<` vs. `≤`) mark the entire answer wrong with no soft warning to check symbols.
- **No mid-test reset:** Getting stuck or making a silly early error locks learners into finishing/failing the entire quiz before retaking.
- **Thin wrong-answer feedback:** Showing the correct answer without diagnosing *which step* went wrong encourages guessing on multiple-choice questions.
- **Punishing mastery drops:** Missing a review question lowers the headline mastery percentage, turning practice into anxiety.
- **Prerequisite jumps & aging videos:** Some modules reference terminology not yet taught; older videos have slower pacing or lower audio clarity; advanced college math practice feels thin compared to K–12.
- **Mobile math input & performance:** Finding special math symbols on small screens is awkward; heavy media feels sluggish on low-end devices.

---

## Design mitigations mapped to LearnLoop

| Complaint pattern | Our concrete counter-design | Where it lives |
|---|---|---|
| Paywalls, trial traps, ads, hearts | Free, MIT-licensed, zero billing, zero ads, unlimited attempts. | Repo-wide rule (`docs/swarm-plan.md`) |
| Unverified AI & hallucinated facts | Ground in retrieved Wikipedia/OpenStax/Wikibooks/user docs; generate one lesson per call; second-pass answer-key check; CAS verification for math; **"sourced" vs. "generated"** badges; explicit uncertainty disclosure. | `packages/ai` (Wave 1), Wave 3 accuracy eval |
| Outside knowledge leaking into user-source mode | Strict retrieval-only prompt mode when studying ingested docs; never fabricate citations; show retrieved passage snippet. | Wave 3 ingestion & citations |
| Silent file truncation | Surface exact ingestion coverage (`X of Y pages / chunks indexed`) and warn loudly on oversized or failed PDFs/slides. | Wave 3 ingestion UI |
| Typo / formatting punishment | Case-insensitive default for `short_answer`, edit-distance "close — check spelling/symbol" soft prompt, symbolic CAS comparison for `math_input` (ADR 0002), tolerance support on `numeric`. | Wave 2 `packages/ui/lesson`, Wave 3 CAS |
| No mid-test reset or thin feedback | Allow instant retry/reset during practice; require `explanation` + optional `hint` on exercises; include `feedback` section before `application`; Wave 3 tutor explains *why your answer missed*. | `packages/schema`, Wave 2 lesson engine, Wave 3 tutor |
| Punishing mastery drops | Keep FSRS retrievability (when to review) separate from highest achieved mastery state; gently resurface weak concepts as leeches with a mini re-teach rather than a red penalty. | `packages/learner` (Wave 1) |
| Steep SRS curve & poor mobile authoring | Ship zero-config FSRS defaults behind simple labels; make AI/template generation handle card drafting so mobile stays focused on crisp review. | `packages/learner`, `packages/content` |
| Single messy chat thread | No free-floating endless chat: scope the Wave 3 tutor per lesson/concept with 6 focused quick actions. | Wave 3 tutor |
| Gamification eclipsing learning | Streaks reward a 1-lesson floor with generous freezes; leagues/challenges are opt-in only; no dark-pattern push notifications. | Wave 4 engagement |
| Sync conflicts & data lock-in | Deterministic Postgres schema + explicit timestamps/idempotent learner events; plain JSON course export/import; works offline in seeded mode. | `packages/db`, Wave 2 persistence, Wave 4 library |
| Shallow depth / missing derivations | Enforce `teach -> guided_practice -> test -> application` order; support `code_completion`, `math_input`, `case_study`, and `scenario` alongside quick drills; link primary sources for deeper reading. | `packages/schema`, Wave 3 advanced exercises |
| Solo-dev longevity & support risk | Open-source MIT license, self-hostable `docker compose`, plain documented JSON format, and transparent error states so users always own their data. | Repo root, Wave 5 deployment docs |
