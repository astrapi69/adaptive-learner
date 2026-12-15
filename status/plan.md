<!-- Copied verbatim into STATUS.md section 3 by scripts/status_board.py, so links are relative to the repository root. Changed only on the owner's word. -->

Open issues are worked by their `P0`..`P5` label, highest first; the queue is BOARD.md "Doable now". This plan adds the direction beyond the open issues. A direction item becomes an issue when its work starts.

Carried over from the retired roadmap on 2026-12-15 (`docs/roadmap-archive/roadmap-retired-2026-12-15.md`), translated, not yet re-confirmed by the owner. Dropped because they are done: the token roles UI (#3072, closed), the Indonesian and the Korean UI (catalogs `id.yaml` and `ko.yaml` ship).

### Next

- **Content repository ecosystem** ([EXP-025](docs/explorations/EXP-025-author-provided-lesson-sets.md), AUTH-03..09): cross-repository author publishing, the `companion_repo` cross-reference, version and update handling, conflict policy, an add flow for book sets, an author guide. AUTH-01/02 shipped (#529, #531); several AUTH tasks need a shared backend (see Later).
- **Layer separation, phases 2 and 3** ([EXP-024](docs/explorations/EXP-024-layer-separation-audit.md)): plugin service modules onto the repository pattern (phase 2), frontend U1 (phase 3). Phase 1 shipped.
- **Content authoring** ([EXP-022](docs/explorations/EXP-022-visual-learning-path.md)): the content browser tree as a graph (UC2) and a relationship editor (UC4).
- **More languages** ([EXP-027](docs/explorations/EXP-027-internationalization-strategy.md), I18N-06..12): an Italian UI, a formal translation QA, more content language pairs, an exercise RTL audit.

### Later (community-funded)

- **Multi-user** ([EXP-030](docs/explorations/EXP-030-multi-user-strategy.md), MU-01..05, MU-10, MU-20): local profiles, then device pairing, then cloud accounts.
- **Server features** ([EXP-023](docs/explorations/EXP-023-multi-content-repository.md), phase C): community star aggregation, trust level 2 (community-verified), a central index, coach aggregation, one-time invite tokens.
- **Right-to-left languages** (EXP-027, I18N-01, I18N-04/12 Arabic, I18N-10): high effort.
- **Deferred longer** (EXP-004, 009, 011, 012, 015): a GitHub organisation, social features, leaderboards and tournaments, a children's variant.
- **SaaS tier** (BL-14..17, BL-19): PostgreSQL, JWT, multi-user, Stripe, once the single-user model reaches a limit.

Smaller items that never became issues are listed in the retired roadmap and backlog under `docs/roadmap-archive/`; one that is still wanted comes back as an issue.
