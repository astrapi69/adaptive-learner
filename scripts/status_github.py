"""The GitHub reader the status scripts share (#3889, #4241).

``status_board.py`` and ``status_schedules.py`` read GitHub through
:class:`GitHub`; every failed read raises :class:`FetchError`, which the
check turns into exit 2: "could not check" is never green (#2083).
:func:`fmt_ts` is the UTC minute both print in their reports.
"""

from __future__ import annotations

import json
import re
import urllib.error
import urllib.request
from datetime import UTC, datetime
from typing import Any


class FetchError(RuntimeError):
    """A GitHub or npm read failed; the run proves nothing."""


def fmt_ts(value: datetime) -> str:
    """The UTC minute a report prints, ``YYYY-MM-DD HH:MM``."""
    return value.astimezone(UTC).strftime("%Y-%m-%d %H:%M")


class GitHub:
    """Minimal REST reader with pagination; every failure raises FetchError."""

    def __init__(self, token: str | None) -> None:
        self.token = token

    def _request(self, url: str) -> tuple[Any, str]:
        headers = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
            "User-Agent": "adaptive-learner-status-board",
        }
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        try:
            with urllib.request.urlopen(
                urllib.request.Request(url, headers=headers), timeout=60
            ) as resp:
                return json.loads(resp.read().decode("utf-8")), resp.headers.get("Link", "")
        except (urllib.error.URLError, json.JSONDecodeError, TimeoutError) as exc:
            raise FetchError(f"GET {url}: {exc}") from exc

    def get(self, path: str) -> Any:
        url = path if path.startswith("https://") else f"https://api.github.com/{path}"
        return self._request(url)[0]

    def get_optional(self, path: str) -> Any | None:
        """Like :meth:`get`, but ``None`` for HTTP 404; every other failure raises."""
        try:
            return self.get(path)
        except FetchError as exc:
            cause = exc.__cause__
            if isinstance(cause, urllib.error.HTTPError) and cause.code == 404:
                return None
            raise

    def get_all(self, path: str) -> list[Any]:
        url: str | None = f"https://api.github.com/{path}"
        items: list[Any] = []
        while url:
            page, link = self._request(url)
            items.extend(page)
            match = re.search(r'<([^>]+)>;\s*rel="next"', link)
            url = match.group(1) if match else None
        return items
