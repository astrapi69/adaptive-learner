# Adaptive Learner

Adaptive learning platform implementing the six-method learning model.
Repository: https://github.com/astrapi69/adaptive-learner
Goals (binding, ranked): docs/reference/GOALS.md
Version: see backend/pyproject.toml (canonical source)
Changelog: changelog/releases/vX.Y.Z.md per release
Where the project stands: STATUS.md (generated, the one entry; every open issue: BOARD.md)

## Tech Stack
Backend: Python 3.11+, FastAPI, SQLAlchemy 2.0, Pydantic v2, Poetry
Frontend: React 19, TypeScript 6 (strict), Vite 8, Tailwind CSS 4, shadcn/ui, Bun
Testing: pytest, Vitest, Playwright
Tooling: Docker, Make, ruff, ESLint, pre-commit
Plugin framework: pluginforge ^0.10.0 (external PyPI package)

## Architecture (4 layers)
Frontend -> Backend -> PluginForge -> Plugins
Dual storage: ApiStorage (default, SQLite) + DexieStorage (IndexedDB, GitHub Pages)
Key resolution: env > ~/.config/adaptive_learner/secrets.yaml > Fernet-encrypted DB
Plugin structure: plugins/adaptive-learner-plugin-{name}/ with plugin.py, routes.py, service modules
Full reference: .claude/rules/architecture.md

## Rules (.claude/rules/)
| File | Scope | Content |
|---|---|---|
| ai-workflow/github-issue-policy.md | always | GITHUB-ISSUE-PFLICHT, issue lifecycle, sub-issue closing, issue queue |
| ai-workflow/pr-policy.md | always | PR-PFLICHT: every pushed change opens a PR |
| ai-workflow/testplan-policy.md | always | TESTPLAN-PFLICHT: user-visible changes update the manual test plan |
| ai-workflow/implementation-workflow.md | always | Session start, order for features/plugins/changes, not-allowed list |
| ai-workflow/documentation-protocol.md | always | Journal, doc updates, archival, numeric-claims verification |
| ai-workflow/test-coverage-audits.md | tests | When/how to run coverage audits, where coverage runs |
| architecture.md | backend/plugins/frontend/docs | 4-layer architecture, plugin structure, UI strategy, dual storage |
| coding-standards.md | backend/plugins/frontend | Naming, formatting, Git, function design, tests, security |
| code-hygiene.md | backend/plugins/frontend | Linting, error handling architecture, API conventions, logging |
| design-tokens.md | frontend CSS/TSX | CSS variables, no hardcoded colors, theme enforcement |
| lessons-learned.md + lessons/*.md | always | Pitfall catalogue: index + 7 themed files (core, backend, frontend, content-storage, ci-gates, release-packaging, docs-i18n) |
| quality-checks.md | tests | Test strategy, coverage targets, mutation testing |
| release-workflow.md | on release | Release path: cut by release.yml, finish by release-finish.yml |
| reusability.md | backend/plugins/frontend | Props-driven, barrel exports, implementation hierarchy |
| tdd.md | tests | Red-Green-Refactor workflow, four-test guideline |
| text-formatting.md | always | Text (not code): em-dash/UTF-8/emoji rules, doc prose style, commit/PR text, GitHub artifacts in English |
| vibe-coding.md | always | Release freeze, no-amend-on-open-PR, priority order |

## Makefile Targets
- make test: fast smoke test (backend + plugins + Vitest)
- make test-coverage: full coverage (opt-in, heavy)
- make sync-versions: propagate backend/pyproject.toml to 19 version-bearing files
- make sync-i18n: regenerate frontend i18n JSON from backend YAML
- make status: regenerate STATUS.md and BOARD.md from GitHub and status/
- make release-test: full release gate (includes dexie-smoke)
- make verify-docs-discipline: docs drift verifier

## Session Start
1. Read STATUS.md (where the project stands, the plan)
2. git log --oneline -10
3. make test (establish green baseline)
4. Read this file + relevant .claude/rules/ per task
5. Taking an issue from BOARD.md: first check it is not taken, then label it `status:in-progress` + `agent:<name>` (cc, ccw, oc); stopping unfinished: remove both (.claude/rules/ai-workflow/implementation-workflow.md)

## Data Model
SQLAlchemy models in backend/app/models/__init__.py:
User, UserSettings, ApiKeyBackup, LearningProject, LearningProfile,
Curriculum, LearningTopic, Lesson, LearningSession, SessionMessage,
SessionRating, SessionNote, ProgressCommit, StepEvaluation, MethodSwitch,
ImportedConversation, ImportedMessage, Subject, Tag, ProjectSubject,
ProjectTag, UserXP, XpPurchase, Badge, UserBadge, UserStreak, AnkiCardSuggestion,
StudyQuestion, LessonProgress, ElementError, SetRun, UserMission,
SpeechRecording, DueReview, ReviewRun
Full spec: docs/adaptive-learner-project-reference.md

## Plugins (14 shipped)
| Plugin | Tier | Purpose |
|---|---|---|
| assessment | 1 | 12 questions, 6-method weights |
| session | 1 | 7-step cycles, streaming, auto-loop |
| tracking | 1 | ProgressCommit writer |
| tools | 1 | Method recommendations |
| gamification | 2 | XP/badges/streak |
| content-loader | 2 | Download lesson sets from GitHub repos |
| anki | 2 | AI-extracted flashcards + .apkg export |
| notebooklm | 2 | Study guide generation |
| learning-repo | 2 | Git-backed Markdown artifacts |
| missions | 2 | Daily adaptive missions |
| ai-anthropic | 3 | Claude provider |
| ai-openai | 3 | GPT provider |
| ai-gemini | 3 | Gemini provider |
| ai-perplexity | 3 | Perplexity provider (OpenAI-compatible, backend-only) |

## Directory Structure (top level)
adaptive-learner/
backend/app/           FastAPI app, routers, services, models
backend/config/        app.yaml + i18n/ (11 catalogs)
plugins/               14 plugin packages
frontend/src/          React app, storage, components, styles
e2e/smoke/             Playwright smoke specs
launcher/              PyInstaller cross-OS launcher
docs/                  audits, help, configuration
changelog/releases/    per-release notes vX.Y.Z.md
scripts/               sync_versions, sync_i18n, verify_docs, ...

## Core Conventions
- Conventional Commits: feat:, fix:, refactor:, docs:, test:, chore:
- Gitflow: develop is active branch, main holds releases only
- PR-PFLICHT: every pushed code change opens a PR (always, not on request)
- GITHUB-ISSUE-PFLICHT: every bug/fix needs an issue first
- TESTPLAN-PFLICHT: user-visible changes update manual test plan (DE + EN)
- Services throw AdaptiveLearnerError, NEVER HTTPException
- No hardcoded colors, use design tokens (var(--token))
- Type hints ALWAYS (Python), strict mode (TypeScript)
- make test must stay green after every change
- No --amend + force-push on open PRs

## Tests
v2.20.0: backend 3543 + plugins 1173 + Vitest 13550 = 18266 tests
E2E: cd e2e && npx playwright test (separate from make test)
Dexie-mode gate: make test-dexie-smoke (aggregated in make release-test)
Current counts: docs/audits/current-coverage.md (canonical, do not duplicate)
