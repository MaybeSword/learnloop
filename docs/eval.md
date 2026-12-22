# Wave 3 accuracy eval

Generated: 2026-12-22T18:00:17.313Z

- Mode: **mocked** (model: `mocked-model`)
- Claims checked: 50
- Valid (answer key verified, or CAS-confirmed): 48 (96.0%)
- Labeled sourced: 45, labeled generated: 5
- Flagged uncertain for disclosure: 2

## Method

Claims 1-45 come from lessons generated for 8 grounded topics (short factual source texts); each MCQ's answer key is checked for term overlap with its source via `verifyExercise` in `packages/ai/src/accuracy`. Claims 46-50 are fixed math expressions checked symbolically with mathjs's CAS (`checkMathInputExercise`), including deliberately non-equivalent pairs to confirm the checker rejects them.

## Failures

- `cas-2` (math, generated): CAS found the two expressions are not equivalent (checked numerically across sample inputs)
- `cas-5` (math, generated): CAS found the two expressions are not equivalent (checked numerically across sample inputs)

## All claims

| id | kind | label | valid | uncertain | reason |
|---|---|---|---|---|---|
| eval-photosynthesis-0-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-0-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-0-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-0-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-0-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-0-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-0-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-0-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-0-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-0-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-0-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-0-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-0-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-0-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-0-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-0-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-1-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-1-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-1-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-1-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-1-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-1-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-1-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-1-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-1-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-1-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-1-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-1-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-1-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-1-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-1-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-dna-structure-1-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-2-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-photosynthesis-2-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-2-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-water-cycle-2-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-2-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-french-revolution-2-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-2-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-cell-structure-2-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-2-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-supply-demand-2-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-2-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-plate-tectonics-2-test-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| eval-newton-first-law-2-guided-1 | mcq | sourced | true | false | 100% of the answer key's key terms are attested in sourceText |
| cas-1 | math | generated | true | false | CAS confirms equivalence: 2 * (x + 1) = 2x + 2 |
| cas-2 | math | generated | false | true | CAS found the two expressions are not equivalent (checked numerically across sample inputs) |
| cas-3 | math | generated | true | false | CAS confirms equivalence: x ^ 2 - 1 = (x - 1) * (x + 1) |
| cas-4 | math | generated | true | false | CAS confirms equivalence: 3 x + 6 = 3 * (x + 2) |
| cas-5 | math | generated | false | true | CAS found the two expressions are not equivalent (checked numerically across sample inputs) |
