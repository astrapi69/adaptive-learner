#!/usr/bin/env python3
"""Write ``frontend/src/data/srs/schedule.json`` from the one source of the
spaced-repetition schedule, ``backend/config/srs/schedule.yaml`` (#4176).

The backend reads the YAML; the Dexie scheduler and the SRS display read
the JSON, so both storage modes schedule alike without an API roundtrip.
The frontend build stage of ``backend/Dockerfile`` sees only ``schema/`` and
``frontend/``, so the copy is generated and committed, not imported across
the tree.

Usage::

    python3 scripts/sync_srs_to_frontend.py          # write the JSON
    python3 scripts/sync_srs_to_frontend.py --check  # exit 1 when it drifts
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import yaml

REPO = Path(__file__).resolve().parent.parent
SRC = REPO / "backend" / "config" / "srs" / "schedule.yaml"
DST = REPO / "frontend" / "src" / "data" / "srs" / "schedule.json"


def render(src: Path = SRC) -> str:
    """The JSON text the frontend copy must hold for ``src``."""
    data = yaml.safe_load(src.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not data:
        raise ValueError(f"{src}: expected a non-empty mapping")
    return json.dumps(data, ensure_ascii=False, indent=2) + "\n"


def main(argv: list[str] | None = None) -> int:
    """Write or check the frontend copy; returns the process exit code."""
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--check", action="store_true", help="exit 1 when the copy drifts")
    parser.add_argument("--src", type=Path, default=SRC, help=argparse.SUPPRESS)
    parser.add_argument("--dst", type=Path, default=DST, help=argparse.SUPPRESS)
    args = parser.parse_args(argv)

    if not args.src.is_file():
        print(f"{args.src} is missing - no source is not an agreeing copy", file=sys.stderr)
        return 1
    expected = render(args.src)
    current = args.dst.read_text(encoding="utf-8") if args.dst.is_file() else None
    if args.check:
        if current != expected:
            print(
                f"{args.dst} does not match {args.src}: run `make sync-srs` and commit both",
                file=sys.stderr,
            )
            return 1
        print(f"SRS schedule copy in sync ({len(json.loads(expected))} keys checked)")
        return 0
    if current == expected:
        print("SRS schedule copy: in sync")
        return 0
    args.dst.parent.mkdir(parents=True, exist_ok=True)
    args.dst.write_text(expected, encoding="utf-8")
    print(f"SRS schedule copy: written to {args.dst}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
