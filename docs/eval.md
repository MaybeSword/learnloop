# Wave 3 accuracy eval

Generated: 2026-12-22T18:12:56.914Z

- Mode: **mocked** (no live Ollama server was reachable; a deterministic mocked model stood in -- this run is NOT a live-model result)
- Claims checked: 50 (all generated-content MCQ claims, answer-key-verified against their source)
- Valid: 50 (100.0%)
- Labeled sourced: 50, labeled generated: 0
- Flagged uncertain for disclosure: 0

## Method

All 50 claims come from lessons generated for 8 grounded topics (short factual source texts), cycled as many times as needed; each MCQ's answer key is checked for term overlap with its source via `verifyExercise` in `packages/ai/src/accuracy`. These are the 50 claims the gate counts; CAS math checks are reported separately below and are not included in the claim count or accuracy percentage above.

## Failures

None.

## CAS math checks (separate from the 50 claims above)

3/5 valid. Fixed algebraic pairs, including deliberately non-equivalent ones, checked symbolically with mathjs via `checkMathInputExercise` to confirm the CAS checker both confirms real equivalences and rejects false ones.

| id | valid | reason |
|---|---|---|
| cas-1 | true | CAS confirms equivalence: 2 * (x + 1) = 2x + 2 |
| cas-2 | false | CAS found the two expressions are not equivalent (checked numerically across sample inputs) |
| cas-3 | true | CAS confirms equivalence: x ^ 2 - 1 = (x - 1) * (x + 1) |
| cas-4 | true | CAS confirms equivalence: 3 x + 6 = 3 * (x + 2) |
| cas-5 | false | CAS found the two expressions are not equivalent (checked numerically across sample inputs) |

## All 50 claims

| id | label | valid | uncertain | reason |
|---|---|---|---|---|
| eval-photosynthesis-0-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-0-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-0-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-0-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-0-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-0-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-0-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-0-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-0-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-0-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-0-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-0-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-0-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-0-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-0-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-0-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-1-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-1-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-1-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-1-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-1-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-1-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-1-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-1-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-1-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-1-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-1-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-1-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-1-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-1-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-1-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-1-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-2-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-2-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-2-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-2-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-2-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-2-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-2-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-2-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-2-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-2-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-2-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-2-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-2-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-2-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-2-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-2-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-3-guided-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-3-test-1 | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
