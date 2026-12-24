"""Whether the scheduled workflows of the listed repositories still run (#4241).

GitHub stops the scheduled workflows of a public repository after 60 days
without activity in it, and the stopped repository cannot report that
itself: nothing runs there any more. ``status_board.py check
--with-schedules`` therefore reads, for every listed repository, each
workflow with an ``on.schedule`` on its default branch and reports one whose
state is not ``active`` (``disabled_inactivity`` is the direct signal), whose
newest scheduled run is more than :data:`SCHEDULE_STALE_AFTER` old (the
absence of runs, an indication; counted from the workflow's creation while
it has none), or whose cron runs less often than weekly (no threshold exists
for it). Any failed or unexpected read raises :class:`FetchError`, and so
does a read that finds no scheduled workflow at all: neither counts as
healthy.
"""

from __future__ import annotations

import base64
from dataclasses import dataclass
from datetime import datetime, timedelta

import yaml
from status_github import FetchError, GitHub, fmt_ts

# A cron that fires at least weekly, plus a late start: measured on
# 2026-12-24, all 62 scheduled workflows of the 13 listed repositories ran
# daily or weekly and the daily ones started up to 7.7 hours late (#4241).
SCHEDULE_STALE_AFTER = timedelta(days=10)


@dataclass(frozen=True)
class ScheduledWorkflow:
    """A workflow with an ``on.schedule`` on its repository's default branch."""

    repo: str
    path: str
    state: str
    crons: tuple[str, ...]
    created_at: datetime
    last_run: datetime | None


def at_least_weekly(cron: str) -> bool:
    """True when ``cron`` fires at least once a week.

    Five fields with day of month and month both ``*``: whatever the day of
    the week says, every week has a matching day. Anything else (a day of the
    month, a month, a field count GitHub does not use) has no threshold here.
    """
    fields = cron.split()
    return len(fields) == 5 and fields[2] == "*" and fields[3] == "*"


def workflow_crons(text: str) -> tuple[str, ...]:
    """The cron expressions of a workflow file's ``on.schedule``.

    PyYAML reads the bare key ``on`` as ``True`` (YAML 1.1), so both keys are
    looked up. Raises ``ValueError`` when the file does not parse.
    """
    try:
        doc = yaml.safe_load(text)
    except yaml.YAMLError as exc:
        raise ValueError(f"does not parse: {exc}") from exc
    if not isinstance(doc, dict):
        return ()
    triggers = doc.get("on", doc.get(True))
    if not isinstance(triggers, dict) or not isinstance(triggers.get("schedule"), list):
        return ()
    return tuple(
        str(item["cron"])
        for item in triggers["schedule"]
        if isinstance(item, dict) and "cron" in item
    )


def schedule_findings(schedules: tuple[ScheduledWorkflow, ...], as_of: datetime) -> list[str]:
    """Every scheduled workflow that is off or has stopped running.

    The state is the direct signal and settles the workflow; the age of its
    newest scheduled run is the indication, measured from the workflow's
    creation while it has none. A cron rarer than weekly is reported, not
    passed: no threshold exists for it.
    """
    findings: list[str] = []
    for wf in schedules:
        where = f"{wf.repo} {wf.path}"
        if wf.state != "active":
            findings.append(f"{where}: scheduled workflow is {wf.state}, its schedule does not run")
            continue
        rare = [cron for cron in wf.crons if not at_least_weekly(cron)]
        if rare:
            findings.append(
                f"{where}: cron {', '.join(rare)} runs less often than weekly or is not "
                "understood; no threshold is set for it"
            )
            continue
        since = wf.last_run or wf.created_at
        if as_of - since > SCHEDULE_STALE_AFTER:
            what = (
                f"last scheduled run {fmt_ts(wf.last_run)} UTC"
                if wf.last_run
                else f"no scheduled run since it was created {fmt_ts(wf.created_at)} UTC"
            )
            findings.append(f"{where}: {what}, more than {SCHEDULE_STALE_AFTER.days} days ago")
    return findings


def schedule_summary(
    schedules: tuple[ScheduledWorkflow, ...], repos: tuple[str, ...], as_of: datetime
) -> list[str]:
    """Per repository: how many scheduled workflows, and when they last ran."""
    lines = [
        f"scheduled workflows: {len(schedules)} in {len(repos)} repositories, as of "
        f"{fmt_ts(as_of)} UTC, threshold {SCHEDULE_STALE_AFTER.days} days"
    ]
    for repo in repos:
        own = [wf for wf in schedules if wf.repo == repo]
        runs = sorted(wf.last_run for wf in own if wf.last_run)
        if not own:
            lines.append(f"  {repo}: no scheduled workflow")
            continue
        span = f"last runs {fmt_ts(runs[0])} .. {fmt_ts(runs[-1])} UTC" if runs else "no run"
        never = len(own) - len(runs)
        lines.append(
            f"  {repo}: {len(own)} scheduled, {span}"
            + (f", {never} without a run" if never and runs else "")
        )
    return lines


# --- GitHub reads ---------------------------------------------------------------------


def _parse_ts(value: object, where: str) -> datetime:
    if not isinstance(value, str):
        raise FetchError(f"{where}: no timestamp in the payload")
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def _default_branch_crons(gh: GitHub, owner: str, repo: str, path: str) -> tuple[str, ...]:
    """Crons of a workflow file on the default branch, ``()`` when it is not there.

    GitHub runs a schedule only from the default branch, so a workflow whose
    file is gone from it (a 404) has none; every other failure raises.
    """
    content = gh.get_optional(f"repos/{owner}/{repo}/contents/{path}")
    if content is None:
        return ()
    if not isinstance(content, dict) or content.get("encoding") != "base64":
        raise FetchError(f"{repo} {path}: unexpected contents payload")
    try:
        return workflow_crons(base64.b64decode(str(content.get("content", ""))).decode("utf-8"))
    except ValueError as exc:
        raise FetchError(f"{repo} {path}: {exc}") from exc


def _newest_scheduled_run(
    gh: GitHub, base: str, workflow_id: object, where: str
) -> datetime | None:
    """When the workflow's newest ``schedule`` run was created, ``None`` when it has none."""
    payload = gh.get(f"{base}/{workflow_id}/runs?event=schedule&per_page=1")
    runs = payload.get("workflow_runs") if isinstance(payload, dict) else None
    if not isinstance(runs, list):
        raise FetchError(f"{where}: unexpected runs payload")
    if not runs:
        return None
    if runs[0].get("event") != "schedule":
        raise FetchError(f"{where}: asked for schedule runs, got a {runs[0].get('event')} run")
    return _parse_ts(runs[0].get("created_at"), where)


def _repo_schedules(gh: GitHub, owner: str, repo: str) -> list[ScheduledWorkflow]:
    base = f"repos/{owner}/{repo}/actions/workflows"
    payload = gh.get(f"{base}?per_page=100")
    workflows = payload.get("workflows") if isinstance(payload, dict) else None
    if not isinstance(workflows, list) or payload.get("total_count", 0) > len(workflows):
        raise FetchError(f"{repo}: unexpected or incomplete workflow list")
    found: list[ScheduledWorkflow] = []
    for wf in workflows:
        path = str(wf.get("path", ""))
        if not path.startswith(".github/workflows/"):
            continue
        crons = _default_branch_crons(gh, owner, repo, path)
        if not crons:
            continue
        where = f"{repo} {path}"
        if not isinstance(wf.get("state"), str):
            raise FetchError(f"{where}: no workflow state in the payload")
        found.append(
            ScheduledWorkflow(
                repo=repo,
                path=path,
                state=wf["state"],
                crons=crons,
                created_at=_parse_ts(wf.get("created_at"), where),
                last_run=_newest_scheduled_run(gh, base, wf.get("id"), where),
            )
        )
    return found


def fetch_schedules(
    gh: GitHub, owner: str, repos: tuple[str, ...]
) -> tuple[ScheduledWorkflow, ...]:
    """Every scheduled workflow of the listed repositories.

    Raises FetchError on any failed or unexpected read, and when no
    repository has a scheduled workflow at all: a read that failed, or found
    nothing, never counts as a healthy schedule.
    """
    found: list[ScheduledWorkflow] = []
    for repo in repos:
        found += _repo_schedules(gh, owner, repo)
    if not found:
        raise FetchError(
            f"no scheduled workflow found in {len(repos)} repositories; "
            "an empty set is not a clean one"
        )
    return tuple(found)
