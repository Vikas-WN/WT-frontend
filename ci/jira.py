"""Jira pre-merge check (PMC): a change is merged only for a card that somebody is working on.

    python3 ci/jira.py pull-request      checks TITLE and BRANCH (runs from .github/workflows/jira.yml)
    python3 ci/jira.py keys "some text"  prints the card numbers in a text

It needs JIRA_BASE_URL, JIRA_EMAIL and JIRA_API_TOKEN from the environment. Without them it fails: a check that can't
ask Jira must not say yes. The guide: docs/operations/delivery.md in the backend. The same file is in both repositories.
It needs only Python itself."""

from __future__ import annotations

import base64
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

PROJECT = "WEBTRAK"
KEY = re.compile(rf"(?<![A-Za-z0-9-]){PROJECT}-[1-9]\d{{0,6}}(?!\d)")
WORKING = "In Progress"
# Between these branches only .github/workflows/cdd.yaml moves changes on.
DELIVERED = {"uat", "prod", "master", "main"}
BRANCH_HELP = (
    f"Call it like this: fix/{PROJECT}-12-half-day-leave. A branch with an open pull request can't get a new name "
    f"without closing it, so make a new one: git switch -c fix/{PROJECT}-12-half-day-leave, push it, and open the "
    "pull request from there."
)


class JiraProblem(Exception):
    """Jira couldn't be asked. The text is safe to show: it never holds an address or a token."""


def keys(text: str) -> list[str]:
    return list(dict.fromkeys(KEY.findall(text or "")))


class Jira:
    def __init__(self, base: str, email: str, token: str) -> None:
        address = urllib.parse.urlsplit(base.strip())
        if address.scheme != "https" or not address.hostname or address.username:
            raise JiraProblem("JIRA_BASE_URL has to be an https:// address.")
        self._base = base.strip().rstrip("/")
        self._who = base64.b64encode(f"{email.strip()}:{token.strip()}".encode()).decode()

    @classmethod
    def from_environment(cls) -> Jira:
        names = ("JIRA_BASE_URL", "JIRA_EMAIL", "JIRA_API_TOKEN")
        if missing := [name for name in names if not os.environ.get(name, "").strip()]:
            raise JiraProblem(f"Jira isn't connected: {', '.join(missing)} missing in the repository's settings.")
        return cls(*(os.environ[name] for name in names))

    def call(self, method: str, path: str, body: dict[str, Any] | None = None) -> Any:
        request = urllib.request.Request(
            f"{self._base}/rest/api/2{path}",
            json.dumps(body).encode() if body is not None else None,
            {"Authorization": f"Basic {self._who}", "Accept": "application/json", "Content-Type": "application/json"},
            method=method,
        )
        try:
            with urllib.request.urlopen(request, timeout=20) as answer:  # nosec B310 (only https, checked above)
                text = answer.read()
        except urllib.error.HTTPError as problem:
            if problem.code == 404:
                raise LookupError(path) from None
            hint = " Is the token still valid?" if problem.code in (401, 403) else ""
            raise JiraProblem(f"Jira answered with {problem.code}.{hint}") from None
        except (OSError, ValueError):
            raise JiraProblem("Jira can't be reached. Try again in a few minutes.") from None
        return json.loads(text) if text else None

    def status(self, key: str) -> str | None:
        """The name of the card's status, or nothing when there is no such card."""
        try:
            return str(self.call("GET", f"/issue/{key}?fields=status")["fields"]["status"]["name"])
        except LookupError:
            return None

    def move(self, key: str, status: str) -> bool:
        ways = self.call("GET", f"/issue/{key}/transitions")["transitions"]
        way = next((one["id"] for one in ways if same(one["to"]["name"], status)), None)
        if way is None:
            return False
        self.call("POST", f"/issue/{key}/transitions", {"transition": {"id": way}})
        return True

    def comment(self, key: str, text: str) -> None:
        self.call("POST", f"/issue/{key}/comment", {"body": text})


def same(one: str | None, other: str) -> bool:
    return (one or "").strip().casefold() == other.casefold()


def not_being_worked_on(jira: Jira, found: list[str]) -> list[str]:
    wrong = []
    for key in found:
        status = jira.status(key)
        if status is None:
            wrong.append(f"{key} doesn't exist in Jira.")
        elif not same(status, WORKING):
            wrong.append(f"{key} is on '{status}'. Move it to '{WORKING}' while you work on it, then run this again.")
    return wrong


def pull_request(title: str, branch: str, base: str, from_here: bool, jira: Jira | None = None) -> list[str]:
    """What stops this pull request. An empty list is a yes."""
    if not from_here:
        return ["It comes from a copy (fork). Only members of the organization work on WebTrak: see CONTRIBUTING.md."]
    if base in DELIVERED:
        return [f"Nothing is merged into {base} by hand. Start the workflow 'CDD' and choose {base}."]
    found, in_branch = keys(title), keys(branch)
    wrong = []
    if not found:
        wrong.append(f"The title names no Jira card. Write it like this: '{PROJECT}-12: what changes'.")
    if not in_branch:
        wrong.append(f"The branch names no Jira card. {BRANCH_HELP}")
    elif found and not set(found) & set(in_branch):
        wrong.append(f"The branch is for {', '.join(in_branch)}, the title for {', '.join(found)}. Use the same card.")
    return wrong or not_being_worked_on(jira or Jira.from_environment(), found)


def main() -> int:
    if sys.argv[1:2] == ["keys"] and len(sys.argv) == 3:
        print("\n".join(keys(sys.argv[2])))
        return 0
    if sys.argv[1:] != ["pull-request"]:
        print(__doc__)
        return 2
    env = os.environ
    try:
        from_here = env.get("FROM_HERE") == "true"
        wrong = pull_request(env.get("TITLE", ""), env.get("BRANCH", ""), env.get("BASE", ""), from_here)
    except JiraProblem as problem:
        wrong = [str(problem)]
    for one in wrong:
        print(f"::error title=Jira pre-merge check::{one}")
    if not wrong:
        print(f"OK: {', '.join(keys(env.get('TITLE', '')))} is on '{WORKING}'.")
    return 1 if wrong else 0


if __name__ == "__main__":
    raise SystemExit(main())
