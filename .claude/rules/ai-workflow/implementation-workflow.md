---
# globs/alwaysApply below document INTENT only - Claude Code loads every rule
# file regardless and strips this frontmatter (verified 2026-07-28, see #2089).
description: Implementation order for features, plugins, and changes
globs:
  - backend/**/*.py
  - plugins/**/*.py
  - frontend/src/**/*
alwaysApply: false
---

# Implementation Workflow

Repeat-task prompt templates (endpoint, plugin service, bugfix, i18n batch)
live in docs/prompts/ (#2742) - start recurring assignments from those
instead of re-deriving the PFLICHT chain per session.

## Session start

On the first message of a session:

1. Read `STATUS.md` (where the project stands, the plan) and, for the open issues, `BOARD.md`.
2. Review recent changes: `git log --oneline -10`
3. Run `make test` (establish a green baseline).
4. Only then start on the task.

Fresh-worktree precondition: environments bind to the checkout PATH, so a
new `git worktree add` has none. BEFORE the first commit run
`cd backend && poetry env use python3.12 && poetry install --sync` (the env
pin MUST precede the install - the Makefile pins py3.12, an unpinned install
lands in the wrong venv) and `cd frontend && bun install`; docs changes also
need `cd docs && poetry install`. Without this, pre-commit hooks roll the
commit back while printing "Passed", and `make test` fails on missing
imports (recurred 5x on 2026-08-05/06). Never mask exit codes with `| tail`;
after every commit verify HEAD moved (`git log -1`).

## Interpreting "continue" / "next item"

When the user says "continue", "next item", "go on" or similar:

1. Read `BOARD.md` "Doable now" (open issues by `P` label) and `STATUS.md` "Plan".
2. Take the first item by the working mode below: open PRs first, then the top issue of "Doable now". Look at the issue itself first: BOARD.md is a snapshot, and an issue that carries `status:in-progress` by now is taken, so go on to the next one.
3. Before the first change set the labels `status:in-progress` and `agent:<name>` on the issue (a short name such as `agent:cc`, `agent:ccw` or `agent:oc`; create a label the repository lacks). BOARD.md "In progress" names the agent from it. If you stop without finishing, remove both.
4. Name the item you take in your first reply; a new direction (an item of the plan without an issue) goes to the owner first.

## Order for new features

1. Check whether the feature belongs in a plugin or in the core.
2. Look at existing patterns (e.g. how plugin-export is structured).
3. Schema/model first (Pydantic schema or TypeScript interface).
4. Backend logic (service module, then route).
5. Frontend (extend API client, then UI).
6. Write unit and integration tests (pytest, Vitest).
7. Playwright smoke tests for UI features: for every new UI feature write at least one spec under `e2e/smoke/`. Must cover: happy path, relevant viewport sizes (600/800/1080 for layout-critical features), data-testid selectors (no brittle CSS selectors). Claude Code WRITES the specs, Aster RUNS them. No feature counts as done without a smoke test.
8. Add i18n strings in EVERY catalog under backend/config/i18n/.
9. Conventional commit.
10. Push the branch and open a PR against `develop` (PR-PFLICHT) — always, not only when asked.

## Order for new plugins

1. Create the plugin folder: `plugins/adaptive-learner-plugin-{name}/`
2. `pyproject.toml` with entry point: `[project.entry-points."adaptive_learner.plugins"]`
3. Plugin class: `{Name}Plugin(BasePlugin)` with name, version, depends_on.
4. YAML config: `backend/config/plugins/{name}.yaml`
5. Hook implementations (if needed, new hook specs in hookspecs.py).
6. `routes.py` for API endpoints.
7. Frontend manifest via `get_frontend_manifest()` (UI slots).
8. Tests in `plugins/{name}/tests/`.
9. Enable the plugin in `config/app.yaml` under `enabled`.

## Order for changes

1. Read and understand the existing tests.
2. Implement the change.
3. Adjust or extend the tests.
4. Make sure `make test` stays green.
5. Commit, push, and open a PR against `develop` (PR-PFLICHT) — always, not only when asked.

## Not allowed (AI-specific)

For code-level prohibitions (fetch, console.log, Tailwind, etc.) see coding-standards.md and architecture.md.

Additionally for the AI:

- Introduce new dependencies without asking first.
- Change architectural decisions (e.g. replace SQLAlchemy, replace TipTap).
- Change PluginForge code from inside AdaptiveLearner (separate repo!).
- Change the plugin structure (BasePlugin, hook specs) without asking.
- Generate code "for later". Only what is needed now.
- Delete, comment out or weaken existing tests to make `make test` green.
- Build custom TipTap extensions without first checking whether an official one exists.
- Throw HTTPException from service functions. Services use AdaptiveLearnerError subclasses (see code-hygiene.md).
- In autonomous mode, guess when something is unclear. Prefer to stop and document the uncertainty.

## Working mode with the owner (2026-09-25)

- The P0..P5 order (`documentation-protocol.md`) is the queue: open PRs first,
  then top to bottom, without asking what comes next. Decide reversible steps
  yourself; collect genuine owner decisions (new issues, direction, irreversible
  steps) and present them once, at the end of a round. No interim status messages.
- Before a round, list every shell command it will run in one message, wait for
  the owner's go, then run them as ONE Bash call with the commands written out.
  No script file: `bash step.sh` hides the commands from the permission dialog.
- A command starts with the tool itself: a leading `VAR=`, `export`, `$(...)` or
  a loop prompts the owner for that call. Subagent prompts carry this rule and the
  allowed tools; a refused command is reported to the orchestrator, never worked
  around and never asked of the owner.

## Current state

See architecture.md for architectural details. Additionally note:

- Current version: see `backend/pyproject.toml` (canonical) — every other version-bearing file derives via `make sync-versions`.
- Tests: see `docs/audits/current-coverage.md` for current counts. `make test` covers backend+plugins+Vitest, E2E is separate.
- SQLAlchemy models: one file, `backend/app/models/__init__.py`; the model list and the plugin table live in CLAUDE.md.
- TipTap (official extensions only, see `frontend/package.json`) — rich text in session notes, curriculum descriptions, and lesson content.
- Deployment: Docker Compose, port 18001 (backend) + 15174 (frontend dev), install.sh one-liner. GitHub-Pages-shape build runs Dexie-mode at `https://astrapi69.github.io/adaptive-learner/`.
- IMPORTANT: Before writing custom code, ALWAYS check whether a TipTap extension or library already exists.
- IMPORTANT: See lessons-learned.md (index) and lessons/*.md for known pitfalls.
