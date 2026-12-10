#!/usr/bin/env python3
"""Measure lesson length across content repositories (#3850).

Walks ``sets/**/lessons/*.json`` of every given content repository and
reports, per set / per repo / overall:

- share of lessons whose RAW JSON actually carries ``estimated_minutes``
  (the schema has ``"default": 10``, so a parsed value can never answer
  the presence question - see the owner's comment on #3850),
- distribution of the present ``estimated_minutes`` values and of the
  step count (min / median / p90 / max, p90 = nearest rank),
- Pearson and Spearman correlation between step count and
  ``estimated_minutes`` over the lessons that carry the field,
- lessons above 10 and above 15 minutes, and the share sitting exactly
  on the schema default 10,
- sample lessons: the longest by minutes, the longest by steps, and
  examples without the field.

Stdlib only. Usage::

    python3 scripts/audit_lesson_length.py REPO_DIR [REPO_DIR ...] \\
        [--out report.md] [--json data.json]

The markdown output is the measurement body of the audit report; the
JSON output carries the same numbers for machine consumption.
"""

from __future__ import annotations

import argparse
import json
import math
import statistics
import subprocess
import sys
from pathlib import Path
from typing import Any


def git_head(repo: Path) -> str:
    """Short HEAD hash of a repository, or 'unknown' off a git checkout."""
    try:
        out = subprocess.run(
            ["git", "-C", str(repo), "rev-parse", "--short", "HEAD"],
            capture_output=True,
            text=True,
            check=True,
        )
        return out.stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return "unknown"


def percentile_nearest_rank(values: list[float], pct: float) -> float:
    """Nearest-rank percentile: sort, take index ceil(pct/100 * n) - 1."""
    if not values:
        return float("nan")
    ordered = sorted(values)
    idx = max(0, math.ceil(pct / 100.0 * len(ordered)) - 1)
    return float(ordered[idx])


def describe(values: list[float]) -> dict[str, float]:
    """min / median / p90 / max of a sample, NaN-free only when empty."""
    if not values:
        return {
            "min": float("nan"),
            "median": float("nan"),
            "p90": float("nan"),
            "max": float("nan"),
        }
    return {
        "min": float(min(values)),
        "median": float(statistics.median(values)),
        "p90": percentile_nearest_rank(values, 90),
        "max": float(max(values)),
    }


def pearson(xs: list[float], ys: list[float]) -> float:
    """Pearson r; NaN when a side has zero variance or n < 2."""
    if len(xs) < 2:
        return float("nan")
    mx, my = statistics.mean(xs), statistics.mean(ys)
    dx = [x - mx for x in xs]
    dy = [y - my for y in ys]
    denom = math.sqrt(sum(d * d for d in dx) * sum(d * d for d in dy))
    if denom == 0:
        return float("nan")
    return sum(a * b for a, b in zip(dx, dy, strict=True)) / denom


def _ranks(values: list[float]) -> list[float]:
    """Average ranks (ties share the mean of their positions)."""
    order = sorted(range(len(values)), key=lambda i: values[i])
    ranks = [0.0] * len(values)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and values[order[j + 1]] == values[order[i]]:
            j += 1
        avg = (i + j) / 2.0 + 1.0
        for k in range(i, j + 1):
            ranks[order[k]] = avg
        i = j + 1
    return ranks


def spearman(xs: list[float], ys: list[float]) -> float:
    """Spearman rho = Pearson over average ranks."""
    return pearson(_ranks(xs), _ranks(ys))


def collect_repo(repo: Path) -> dict[str, Any]:
    """Walk one content repository, return per-set rows and anomalies."""
    sets: list[dict[str, Any]] = []
    anomalies: list[str] = []
    for lesson_path in sorted(repo.glob("sets/**/lessons/*.json")):
        rel = lesson_path.relative_to(repo)
        # sets/<lang>/<set-id>/lessons/<id>.json (or sets/<set-id>/...)
        set_dir = lesson_path.parent.parent
        set_id = str(set_dir.relative_to(repo / "sets"))
        try:
            raw = json.loads(lesson_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            anomalies.append(f"{rel}: unreadable ({exc})")
            continue
        if not isinstance(raw, dict):
            anomalies.append(f"{rel}: top level is not an object")
            continue
        present = "estimated_minutes" in raw
        minutes = raw.get("estimated_minutes")
        if present and (not isinstance(minutes, int) or isinstance(minutes, bool)):
            anomalies.append(f"{rel}: estimated_minutes is not an integer ({minutes!r})")
            present, minutes = False, None
        if present and not 1 <= minutes <= 240:
            anomalies.append(f"{rel}: estimated_minutes out of schema range ({minutes})")
        steps_raw = raw.get("steps", [])
        if not isinstance(steps_raw, list):
            anomalies.append(f"{rel}: steps is not a list")
            steps_raw = []
        sets.append(
            {
                "set": set_id,
                "lesson": raw.get("id", lesson_path.stem),
                "path": str(rel),
                "present": present,
                "minutes": minutes if present else None,
                "steps": len(steps_raw),
            }
        )
    return {"repo": repo.name, "head": git_head(repo), "lessons": sets, "anomalies": anomalies}


def summarize(rows: list[dict[str, Any]]) -> dict[str, Any]:
    """Aggregate a list of lesson rows into the audit's numbers."""
    n = len(rows)
    with_field = [r for r in rows if r["present"]]
    minutes = [r["minutes"] for r in with_field]
    steps_all = [r["steps"] for r in rows]
    steps_paired = [r["steps"] for r in with_field]
    per_step = [r["minutes"] / r["steps"] for r in with_field if r["steps"] > 0]
    return {
        "lessons": n,
        "with_field": len(with_field),
        "share_with_field": (len(with_field) / n) if n else float("nan"),
        "minutes": describe(minutes),
        "steps": describe(steps_all),
        "pearson_steps_minutes": pearson(steps_paired, minutes),
        "spearman_steps_minutes": spearman(steps_paired, minutes),
        "above_10": sum(1 for m in minutes if m > 10),
        "above_15": sum(1 for m in minutes if m > 15),
        "exactly_10": sum(1 for m in minutes if m == 10),
        "minutes_per_step_median": float(statistics.median(per_step)) if per_step else float("nan"),
    }


def fmt(x: float, nd: int = 1) -> str:
    return "n/a" if isinstance(x, float) and math.isnan(x) else f"{x:.{nd}f}"


def render_markdown(repos: list[dict[str, Any]], overall: dict[str, Any]) -> str:
    """The measurement body: per-repo table, per-set table, samples."""
    lines: list[str] = []
    lines.append("## Measurements")
    lines.append("")
    lines.append("p90 = nearest rank. Correlations over lessons carrying the field only.")
    lines.append("")
    lines.append("### Per repository")
    lines.append("")
    lines.append(
        "| Repo | HEAD | Lessons | with field | min | med | p90 | max | steps med | steps p90 | r (P) | rho (S) | >10 | >15 | =10 |"
    )
    lines.append("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    for repo in repos:
        s = summarize(repo["lessons"])
        m, st = s["minutes"], s["steps"]
        share = f"{s['share_with_field'] * 100:.0f}%" if s["lessons"] else "n/a"
        lines.append(
            f"| `{repo['repo']}` | `{repo['head']}` | {s['lessons']} | {s['with_field']} ({share}) "
            f"| {fmt(m['min'], 0)} | {fmt(m['median'])} | {fmt(m['p90'], 0)} | {fmt(m['max'], 0)} "
            f"| {fmt(st['median'])} | {fmt(st['p90'], 0)} "
            f"| {fmt(s['pearson_steps_minutes'], 2)} | {fmt(s['spearman_steps_minutes'], 2)} "
            f"| {s['above_10']} | {s['above_15']} | {s['exactly_10']} |"
        )
    m, st = overall["minutes"], overall["steps"]
    lines.append(
        f"| **overall** | | **{overall['lessons']}** | **{overall['with_field']} "
        f"({overall['share_with_field'] * 100:.0f}%)** | {fmt(m['min'], 0)} | {fmt(m['median'])} "
        f"| {fmt(m['p90'], 0)} | {fmt(m['max'], 0)} | {fmt(st['median'])} | {fmt(st['p90'], 0)} "
        f"| {fmt(overall['pearson_steps_minutes'], 2)} | {fmt(overall['spearman_steps_minutes'], 2)} "
        f"| **{overall['above_10']}** | **{overall['above_15']}** | **{overall['exactly_10']}** |"
    )
    lines.append("")
    lines.append("### Per set")
    lines.append("")
    lines.append(
        "| Repo | Set | Lessons | with field | min | med | p90 | max | steps med | steps max | >10 | >15 |"
    )
    lines.append("|---|---|---|---|---|---|---|---|---|---|---|---|")
    for repo in repos:
        by_set: dict[str, list[dict[str, Any]]] = {}
        for row in repo["lessons"]:
            by_set.setdefault(row["set"], []).append(row)
        for set_id in sorted(by_set):
            s = summarize(by_set[set_id])
            m, st = s["minutes"], s["steps"]
            share = f"{s['share_with_field'] * 100:.0f}%" if s["lessons"] else "n/a"
            lines.append(
                f"| `{repo['repo']}` | `{set_id}` | {s['lessons']} | {s['with_field']} ({share}) "
                f"| {fmt(m['min'], 0)} | {fmt(m['median'])} | {fmt(m['p90'], 0)} | {fmt(m['max'], 0)} "
                f"| {fmt(st['median'])} | {fmt(st['max'], 0)} | {s['above_10']} | {s['above_15']} |"
            )
    lines.append("")
    lines.append("### Sample lessons")
    lines.append("")
    all_rows = [dict(r, repo=repo["repo"]) for repo in repos for r in repo["lessons"]]
    longest = sorted((r for r in all_rows if r["present"]), key=lambda r: -r["minutes"])[:10]
    lines.append("Longest by estimated_minutes (field present):")
    lines.append("")
    lines.append("| Repo | Set | Lesson | minutes | steps |")
    lines.append("|---|---|---|---|---|")
    for r in longest:
        lines.append(
            f"| `{r['repo']}` | `{r['set']}` | `{r['path']}` | {r['minutes']} | {r['steps']} |"
        )
    lines.append("")
    most_steps = sorted(all_rows, key=lambda r: -r["steps"])[:10]
    lines.append("Longest by step count:")
    lines.append("")
    lines.append("| Repo | Set | Lesson | steps | minutes (raw) |")
    lines.append("|---|---|---|---|---|")
    for r in most_steps:
        raw = str(r["minutes"]) if r["present"] else "absent"
        lines.append(f"| `{r['repo']}` | `{r['set']}` | `{r['path']}` | {r['steps']} | {raw} |")
    lines.append("")
    missing = [r for r in all_rows if not r["present"]][:10]
    if missing:
        lines.append("Examples WITHOUT the field (schema default 10 would apply on parse):")
        lines.append("")
        lines.append("| Repo | Set | Lesson | steps |")
        lines.append("|---|---|---|---|")
        for r in missing:
            lines.append(f"| `{r['repo']}` | `{r['set']}` | `{r['path']}` | {r['steps']} |")
        lines.append("")
    anomalies = [f"`{repo['repo']}`: `{a}`" for repo in repos for a in repo["anomalies"]]
    lines.append("### Anomalies")
    lines.append("")
    if anomalies:
        for a in anomalies:
            lines.append(f"- {a}")
    else:
        lines.append("None: every lesson file parsed, every present value an integer in [1, 240].")
    lines.append("")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("repos", nargs="+", type=Path, help="content repository checkouts")
    parser.add_argument("--out", type=Path, help="write the markdown body here (default: stdout)")
    parser.add_argument("--json", type=Path, help="also write the raw numbers as JSON")
    args = parser.parse_args(argv)

    repos = [collect_repo(r.resolve()) for r in args.repos]
    all_rows = [row for repo in repos for row in repo["lessons"]]
    overall = summarize(all_rows)

    body = render_markdown(repos, overall)
    if args.out:
        args.out.write_text(body, encoding="utf-8")
        print(f"wrote {args.out} ({overall['lessons']} lessons, {len(repos)} repos)")
    else:
        print(body)
    if args.json:
        payload = {"overall": overall, "repos": repos}
        args.json.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"wrote {args.json}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
