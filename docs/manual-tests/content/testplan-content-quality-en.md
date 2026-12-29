# Testplan: Content Quality (Native Speaker Sample) — PRIO 3

New here? First read [Before the first test case](../testplan-adaptive-learner-en.md#before-the-first-test-case).

- **PRIO**: 3
- **Issues**: #2355, #2364
- **Status**: open
- **Last verified**: –

## 1. Prerequisites

| What | Details |
|------|---------|
| Device | Any (desktop, iPhone, Ubuntu) – domain knowledge required |
| Version | Current `develop` or latest release |
| Content | Official content sets (DE-EN A1/B1, AI beginner DE, Ansible QE, Japanese A1, Korean A1, Chinese A1, Italian A1, Portuguese-BR A1) |
| Note | Requires domain knowledge. Not automatable. |

## 2. Setup Before the First Test Case

1. Open the app.
2. Download the relevant content sets (if not already present).
3. No further preparation needed.

## 3. Test Cases

### TS-0020 Content Quality (Native Speaker Sample)

> Requires domain knowledge. Not automatable.

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0108 | German-English A1/B1: translations correct? | | | |
| TC-0109 | AI for beginners (DE): technical terms correct? explanations clear? | | | |
| TC-0110 | Ansible QE: commands correct? syntax right? | | | |
| TC-0111 | Japanese A1: hiragana/katakana correct? romanization right? | | | |
| TC-0112 | Korean A1: hangul correct? romanization right? | | | |
| TC-0113 | Chinese A1: pinyin correct? characters right? | | | |
| TC-0114 | Italian A1: spot check grammar/vocabulary | | | |
| TC-0115 | Portuguese-BR A1: spot check | | | |
| TC-0116 | AI-generated error correction (#2355/#2364): for a generated `ext:al-error-correction` exercise, check that the marked token is really the wrong one and the accepted correction actually fixes it. Schema-conformant is not the same as meaningful: an already-correct marked token is valid but not a real exercise, and no automation can detect it (this spot check only). The same idea applies to the graded quiz and reading comprehension - solvable, unambiguous, grading as expected | | | |

> **Note**: Similarly applies to the graded quiz and reading comprehension – solvable, unambiguous, evaluation as expected.

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 3).*
