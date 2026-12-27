"""Fails when an installed package has a known security hole that nobody has accepted in writing.

    pip-audit … -f json | python ci/vulnerabilities.py       pnpm audit --json | python ci/vulnerabilities.py

ci/accepted-vulnerabilities.json lists the accepted ones: package, id, why, and until when. After that date it fails again.
The same file is in both repositories. It needs only Python itself."""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path
from typing import Any

ACCEPTED = Path(__file__).with_name("accepted-vulnerabilities.json")
STOPS = {"high", "critical", "unknown"}  # pip-audit doesn't say how severe a hole is, so all of its findings count


def found(report: dict[str, Any]) -> list[tuple[str, str, str, str]]:
    """(package, id, severity, fixed in)"""
    if "dependencies" in report:
        return [(p["name"], v["id"], "unknown", ", ".join(v.get("fix_versions") or [])) for p in report["dependencies"] for v in p.get("vulns", [])]
    if "advisories" in report:
        return [(a["module_name"], a["github_advisory_id"], a["severity"], a.get("patched_versions") or "") for a in report["advisories"].values()]
    raise ValueError("This is not a report of pip-audit or pnpm audit.")


def judge(report: dict[str, Any], accepted: list[dict[str, str]], today: date) -> tuple[list[str], list[str]]:
    """(what stops the pull request, what is only worth knowing)"""
    until = {(one["package"], one["id"]): date.fromisoformat(one["until"]) for one in accepted if one["why"].strip()}
    stops, notes = [], []
    for package, name, severity, fixed in sorted(set(found(report))):
        text = f"{package}: {name} ({severity}), {f'fixed in {fixed}' if fixed else 'no fixed version yet'}"
        last = until.get((package, name))
        if last and last >= today:
            notes.append(f"{text}. Accepted until {last:%d %b %Y}.")
        elif severity in STOPS:
            stops.append(f"{text}.{f' It was accepted only until {last:%d %b %Y}.' if last else ''}")
        else:
            notes.append(f"{text}.")
    return stops, notes


def main() -> int:
    stops, notes = judge(json.load(sys.stdin), json.loads(ACCEPTED.read_text(encoding="utf-8")), date.today())
    for one in notes:
        print(f"::warning::{one}")
    for one in stops:
        print(f"::error::{one}")
    print(f"{len(stops)} security holes to fix, {len(notes)} accepted or minor.")
    return 1 if stops else 0


if __name__ == "__main__":
    sys.exit(main())
