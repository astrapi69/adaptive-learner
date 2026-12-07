# Testplan: Content Quality (Native Speaker Sample) — PRIO 3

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

| TC | Step | Expected Result | OK | BUG (Screenshot + Browser/Device) |
|----|------|-----------------|----|-----------------------------------|
| TC-0108 | German-English A1/B1: check translations | Translations correct | | |
| TC-0109 | AI beginner (DE): check terminology and explanations | Terminology correct, explanations understandable | | |
| TC-0110 | Ansible QE: check commands and syntax | Commands correct, syntax correct | | |
| TC-0111 | Japanese A1: check Hiragana/Katakana and romanization | Hiragana/Katakana correct, romanization correct | | |
| TC-0112 | Korean A1: check Hangul and romanization | Hangul correct, romanization correct | | |
| TC-0113 | Chinese A1: check Pinyin and characters | Pinyin correct, characters correct | | |
| TC-0114 | Italian A1: sample grammar/vocabulary | Sample correct | | |
| TC-0115 | Portuguese-BR A1: sample | Sample correct | | |
| TC-0116 | AI-generated error correction (#2355/#2364): for a generated `ext:al-error-correction` task, check whether the marked token is really the wrong one and the accepted correction meaningfully replaces it | Marked token is really wrong, correction meaningful. Schema-conform does not equal meaningful: an already correct marked token is valid but not a real task, and no automation can detect that (only this sample). Similarly applies to the graded quiz and reading comprehension – solvable, unambiguous, evaluation as expected | | |

> **Note**: Similarly applies to the graded quiz and reading comprehension – solvable, unambiguous, evaluation as expected.

## 4. Reporting Results

- Every test case: OK / BUG (screenshot + browser/device + description).
- For every deviation: screenshot + which step, this becomes an issue with forensics.
- Report results as a comment in the corresponding GitHub issue.

---
*Note: This file was extracted from the consolidated test plan `docs/manual-tests/testplan-adaptive-learner-en.md` (PRIO 3).*
