"""One version number for each repository, the same everywhere it is written.

    python ci/version.py                  the version file, CHANGELOG.md and the code agree
    python ci/version.py --tag v2.0.0     ... and the tag has the same number
    python ci/version.py --notes          prints what CHANGELOG.md says about this version, for the release page

The number lives in pyproject.toml or package.json. How to raise it: CONTRIBUTING.md.
The same file is in both repositories. It needs only Python itself."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

NUMBER = re.compile(r"(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)")
HEADING = re.compile(r"^## \[(?P<version>[^\]]+)\](?: - (?P<day>\d{4}-\d{2}-\d{2}))?\s*$", re.MULTILINE)


def written_version(root: Path) -> str:
    project = root / "pyproject.toml"
    if project.is_file():
        about = project.read_text(encoding="utf-8").partition("[project]")[2].partition("\n[")[0]
        found = re.search(r'^version = "([^"]*)"', about, re.MULTILINE)
        return found[1] if found else "nothing"
    return str(json.loads((root / "package.json").read_text(encoding="utf-8"))["version"])


def notes(changelog: str, version: str) -> str:
    """The text below the heading of this version, up to the next version."""
    headings = list(HEADING.finditer(changelog))
    for place, heading in enumerate(headings):
        if heading["version"] == version and heading["day"]:
            end = headings[place + 1].start() if place + 1 < len(headings) else len(changelog)
            return changelog[heading.end() : end].strip()
    return ""


def problems(root: Path, tag: str | None = None) -> list[str]:
    version = written_version(root)
    wrong = []
    if not NUMBER.fullmatch(version):
        wrong.append(f"{version} is not a version like 2.1.0.")
    changelog = (root / "CHANGELOG.md").read_text(encoding="utf-8")
    if not notes(changelog, version):
        wrong.append(f"CHANGELOG.md says nothing under '## [{version}] - YYYY-MM-DD'.")
    released = [heading["version"] for heading in HEADING.finditer(changelog) if heading["day"]]
    if released and released[0] != version:
        wrong.append(f"The newest version in CHANGELOG.md is {released[0]}, but the version file says {version}.")
    code = root / "app" / "version.py"
    if code.is_file() and f'VERSION = "{version}"' not in code.read_text(encoding="utf-8"):
        wrong.append(f"app/version.py doesn't say {version}.")
    if tag is not None and tag != f"v{version}":
        wrong.append(f"The tag is {tag}, but the version is {version}. The tag has to be v{version}.")
    return wrong


def main() -> int:
    options = argparse.ArgumentParser(description="Checks the version number")
    options.add_argument("--tag")
    options.add_argument("--notes", action="store_true")
    asked = options.parse_args()
    root = Path(__file__).resolve().parents[1]
    wrong = problems(root, asked.tag)
    for one in wrong:
        print(f"::error::{one}", file=sys.stderr)
    if wrong:
        return 1
    version = written_version(root)
    print(notes((root / "CHANGELOG.md").read_text(encoding="utf-8"), version) if asked.notes else f"Version {version}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
