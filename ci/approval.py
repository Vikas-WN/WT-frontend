"""A person has to approve the changes that matter: settings, sign-in, the database, packages, checks and more.

    python3 ci/approval.py --pull 120          write the comment and the status "Human approval"
    python3 ci/approval.py --pull 120 --look   only print what they would say

.github/workflows/approval.yml runs it, always from the default branch, so a pull request can't change its own rules.
Which changes matter is in ci/review.json: every risk with "person". Who may approve is the "*" line of
.github/CODEOWNERS. ci/delivery.py asks the same question again before a release. The same file is in both repositories.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

Json = dict[str, Any]
Api = Callable[..., Any]
MARK = "<!-- webtrak-approval -->"
STATUS = "Human approval"
_SHORT = 12  # characters of a commit in /approve: long enough that nobody can make a second commit that fits
_COMMAND = re.compile(rf"^/approve\s+([0-9a-f]{{{_SHORT},40}})\s*$", re.MULTILINE)
_MOST_FILES = 3000  # GitHub lists no more than that


def github(path: str, body: Json | None = None, method: str = "") -> Any:
    words = ["gh", "api", path, "--method", method or ("POST" if body is not None else "GET")]
    given = json.dumps(body) if body is not None else None
    if given:
        words += ["--input", "-"]
    return json.loads(subprocess.run(words, input=given, check=True, capture_output=True, text=True).stdout)


def every(api: Api, path: str) -> list[Json]:
    found: list[Json] = []
    for page in range(1, 31):
        some = api(f"{path}?per_page=100&page={page}")
        found += some
        if len(some) < 100:
            break
    return found


def owners(text: str) -> set[str]:
    line = next((one.split("#")[0].split() for one in text.splitlines() if one.startswith("*")), [])
    return {name.removeprefix("@").casefold() for name in line[1:]}


@dataclass(frozen=True)
class Need:
    what: str
    look: str
    files: tuple[str, ...]


def needs(files: list[str], settings: Json) -> list[Need]:
    """The changes in these files that a person has to look at."""
    found = []
    for rule in settings["risk"]:
        pattern = re.compile(rule["paths"])
        if rule.get("person") and (hit := tuple(name for name in files if pattern.search(name))):
            found.append(Need(rule["why"], rule["person"], hit))
    if len(files) >= _MOST_FILES:
        found.append(Need("Too many files to check each one", "Can this be split?", ()))
    return found


@dataclass
class Decision:
    commit: str
    author: str
    needs: list[Need]
    owners: set[str]
    approved_by: str = ""
    refused_by: str = ""
    before: bool = False  # someone approved an earlier commit
    alone: bool = field(init=False)

    def __post_init__(self) -> None:
        self.alone = self.owners == {self.author}

    @property
    def good(self) -> bool:
        return not self.needs or bool(self.approved_by and not self.refused_by)


def decide(pull: int, repo: str, owner_file: str, settings: Json, api: Api = github) -> Decision:
    about = api(f"repos/{repo}/pulls/{pull}")
    changed = every(api, f"repos/{repo}/pulls/{pull}/files")
    names = [n for one in changed for n in (one["filename"], one.get("previous_filename")) if n]
    commit = about["head"]["sha"]
    said = Decision(
        commit, ((about["user"] or {}).get("login") or "").casefold(), needs(names, settings), owners(owner_file)
    )
    if not said.needs:
        return said

    # What each code owner said last: (when, yes or no, about which commit).
    last: dict[str, tuple[str, str, str]] = {}

    def heard(person: Json | None, when: str, answer: str, about_commit: str) -> None:
        name = ((person or {}).get("login") or "").casefold()
        may = name in said.owners and person and person.get("type") == "User"
        if may and (name != said.author or said.alone) and when >= last.get(name, ("",))[0]:
            last[name] = (when, answer, about_commit)

    for one in every(api, f"repos/{repo}/pulls/{pull}/reviews"):
        if one["state"] in {"APPROVED", "CHANGES_REQUESTED", "DISMISSED"}:
            heard(one["user"], one["submitted_at"], one["state"], one["commit_id"] or "")
    for one in every(api, f"repos/{repo}/issues/{pull}/comments"):
        # An edited comment doesn't count: people with write access can change each other's comments.
        if one["created_at"] == one["updated_at"] and (named := _COMMAND.search(one["body"] or "")):
            heard(one["user"], one["created_at"], "APPROVED", named[1])

    for name, (_, answer, about_commit) in sorted(last.items()):
        if answer == "CHANGES_REQUESTED":
            said.refused_by = name
        elif answer == "APPROVED" and about_commit and commit.startswith(about_commit):
            said.approved_by = name
        elif answer == "APPROVED":
            said.before = True
    return said


# ---- what people read


def _name(file: str) -> str:
    """A file name comes from the pull request, so nothing in it may work as Markdown."""
    return "`" + re.sub(r"[^\w./@()\[\] +-]", "?", file)[:120] + "`"


def headline(said: Decision) -> str:
    if not said.needs:
        return "Nothing here needs a person's approval."
    if said.refused_by:
        return f"{said.refused_by} asked for changes."
    if said.approved_by:
        return f"Approved by {said.approved_by}" + (", the author and only code owner." if said.alone else ".")
    return "A new push needs a new approval." if said.before else "Waiting for a code owner."


def comment(said: Decision) -> str:
    icon = "✅" if said.good else "❌" if said.refused_by else "✋"
    title = "Approved by a person" if said.good and said.needs else "A person has to approve this"
    lines = [MARK, f"## {icon} {title if said.needs else 'No approval needed any more'}", "", f"**{headline(said)}**"]
    if not said.needs:
        return "\n".join(lines)
    lines += ["", "| What changes | What to look at | Files |", "| --- | --- | --- |"]
    for need in said.needs:
        shown = "<br>".join(_name(one) for one in need.files[:5])
        more = f"<br>and {len(need.files) - 5} more" if len(need.files) > 5 else ""
        lines.append(f"| **{need.what}** | {need.look} | {shown}{more} |")
    if not said.good:
        may = [f"@{name}" for name in sorted(said.owners) if name != said.author or said.alone]
        lines += ["", f"### How to approve commit `{said.commit[:_SHORT]}`", "", f"Who can: {', '.join(may)}", ""]
        if said.alone:
            lines.append("The author is the only code owner, so GitHub's Approve button doesn't work here.")
        else:
            lines.append("**Files changed → Review changes → Approve**, or write this comment:")
        lines += ["", "```text", f"/approve {said.commit[:_SHORT]}", "```"]
    lines += [
        "",
        f"<sub>About commit `{said.commit[:_SHORT]}`. A new push needs a new approval. A machine can't give one, and an "
        "edited comment doesn't count.</sub>",
    ]
    return "\n".join(lines)


def tell(pull: int, repo: str, said: Decision, api: Api = github) -> None:
    mine = next(
        (
            one
            for one in every(api, f"repos/{repo}/issues/{pull}/comments")
            if (one["body"] or "").startswith(MARK) and (one["user"] or {}).get("login") == "github-actions[bot]"
        ),
        None,
    )
    link = mine["html_url"] if mine else ""
    if mine and mine["body"] != comment(said):
        api(f"repos/{repo}/issues/comments/{mine['id']}", {"body": comment(said)}, "PATCH")
    elif said.needs and not mine:
        link = api(f"repos/{repo}/issues/{pull}/comments", {"body": comment(said)})["html_url"]
    state = "success" if said.good else "failure" if said.refused_by else "pending"
    status = {"state": state, "context": STATUS, "description": headline(said)[:140]}
    api(f"repos/{repo}/statuses/{said.commit}", status | ({"target_url": link} if link else {}))


def main() -> int:
    options = argparse.ArgumentParser(description="Has a person approved what matters?")
    options.add_argument("--pull", type=int, required=True)
    options.add_argument("--look", action="store_true")
    asked = options.parse_args()
    repo = os.environ["GITHUB_REPOSITORY"]
    settings = json.loads(Path("ci/review.json").read_text(encoding="utf-8"))
    said = decide(asked.pull, repo, Path(".github/CODEOWNERS").read_text(encoding="utf-8"), settings)
    print(comment(said) if asked.look else headline(said))
    if not asked.look:
        tell(asked.pull, repo, said)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
