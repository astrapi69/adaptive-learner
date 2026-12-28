#!/usr/bin/env bash
# The pinned Bun reads every bun.lock it is given (#3780).
#
# Whether a lockfile is readable depends on the Bun that reads it, so this
# asks that Bun instead of a table of formats: `bun pm hash` parses the lock
# only (no node_modules, no network, the file stays byte-identical; measured
# 2026-10-16 on Bun 1.3.14 and 1.4.2) and exits non-zero on a format it
# cannot read ("UnknownLockfileVersion").
#
# Gate contract (quality-checks.md, #2083): before the real locks it reads an
# unchanged copy of the first lock in a scratch directory (it must pass), then
# the same copy with lockfileVersion 4, a format no pinned Bun reads (it must
# be refused). Either answer wrong, and the check cannot tell a readable lock
# from an unreadable one, so it fails closed (exit 2). The run names every
# lock it read and how many.
#
# Usage: scripts/check_bun_reads_lockfiles.sh <dir with bun.lock>...
# Exit: 0 all readable, 1 a lock Bun cannot read, 2 the check could not run.
set -euo pipefail

if [ "$#" -eq 0 ]; then
    echo "usage: $0 <dir with bun.lock>..." >&2
    exit 2
fi
if ! command -v bun >/dev/null; then
    echo "::error::bun is not on PATH, so no lockfile could be checked"
    exit 2
fi
bun_version=$(bun --version)

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# Run `bun pm hash` in $1; its stderr goes to $work/err.
reads() {
    (cd "$1" && bun pm hash >/dev/null 2>"$work/err")
}

lock_version() {
    grep -oE '"lockfileVersion":[[:space:]]*[0-9]+' "$1" | grep -oE '[0-9]+$' || echo "?"
}

first="$1"
if [ ! -f "$first/bun.lock" ] || [ ! -f "$first/package.json" ]; then
    echo "::error::self-test: $first has no bun.lock and package.json to seed from"
    exit 2
fi
mkdir "$work/copy" "$work/seed"
cp "$first/package.json" "$first/bun.lock" "$work/copy/"
if ! reads "$work/copy"; then
    echo "::error::self-test: Bun $bun_version cannot read an unchanged copy of $first/bun.lock outside its directory ($(head -c 300 "$work/err" | tr '\n' ' ')), so a refusal below would prove nothing"
    exit 2
fi
cp "$first/package.json" "$work/seed/"
sed -E 's/"lockfileVersion":[[:space:]]*[0-9]+/"lockfileVersion": 4/' \
    "$first/bun.lock" >"$work/seed/bun.lock"
if [ "$(lock_version "$work/seed/bun.lock")" != 4 ]; then
    echo "::error::self-test: could not seed lockfileVersion 4 into a copy of $first/bun.lock"
    exit 2
fi
if reads "$work/seed"; then
    echo "::error::self-test: Bun $bun_version accepted a lock with lockfileVersion 4, so this check cannot tell a lock it cannot read; failing closed"
    exit 2
fi
echo "self-test: Bun $bun_version refuses a seeded lockfileVersion 4, as it must"

status=0
for dir in "$@"; do
    lock="$dir/bun.lock"
    if [ ! -f "$lock" ]; then
        echo "::error file=$lock::$lock does not exist"
        status=1
        continue
    fi
    if reads "$dir"; then
        echo "Bun $bun_version reads $lock (lockfileVersion $(lock_version "$lock"))"
    else
        cause=$(head -c 300 "$work/err" | tr '\n' ' ')
        echo "::error file=$lock::Bun $bun_version cannot read $lock (lockfileVersion $(lock_version "$lock")): ${cause}. Regenerate it with Bun $bun_version, or move every Bun pin if the lock came from a newer Bun."
        status=1
    fi
done
echo "checked $# lockfile(s) with Bun $bun_version"
exit "$status"
