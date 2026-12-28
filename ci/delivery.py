"""From develop to production: the scorecard before each step, and the Jira cards that follow. .github/workflows/cdd.yaml
runs it. The guide: docs/operations/delivery.md in the backend. The same file is in both repositories.

    python3 ci/delivery.py scorecard --to uat --card WEBTRAK-20
    python3 ci/delivery.py cards --to uat --from OLD --commit NEW [--card WEBTRAK-20] [--note "..."]
    python3 ci/delivery.py cards --to develop --commit NEW      everything since the last green CI on develop

A step never makes a new commit: the branch moves forward to the commit that was tested. So squash merges into develop
can't make the branches drift apart."""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from ci import approval  # noqa: E402
from ci.jira import WORKING, Jira, JiraProblem, keys, same  # noqa: E402

COMES_FROM = {"uat": "develop", "prod": "uat", "master": "prod", "main": "prod"}
# Where a card has to be before a step, and where the step puts it. A card that is somewhere else isn't moved.
READY = {
    "uat": ("Done", "Verify", "QA", "Closed"),
    "prod": ("QA", "Closed"),
    "master": ("Closed",),
    "main": ("Closed",),
}
MOVES = {"develop": (WORKING, "Done"), "uat": ("Done", "Verify"), "prod": ("QA", "Closed")}
NEEDS_OWNER = {"prod", "master", "main"}
ENOUGH = 80  # of 100
MANY = 25  # changes in one step
APPROVAL = "ci/approval.py"  # and those didn't have to be approved by a person
RULE = "ci/jira.py"  # changes from before this file existed didn't have to name a card
CARD_FOR = re.compile(r"^Card-For: ([0-9a-f]{7,40})\s*$", re.MULTILINE)

Run = Callable[..., str]


def git(*words: str) -> str:
    return subprocess.run(["git", *words], check=True, capture_output=True, text=True).stdout.strip()


def github(path: str) -> Any:
    return json.loads(subprocess.run(["gh", "api", path], check=True, capture_output=True, text=True).stdout)


def works(run: Run, *words: str) -> bool:
    try:
        run(*words)
    except subprocess.CalledProcessError:
        return False
    return True


@dataclass
class Changes:
    """What a step brings, one entry for each merge into develop."""

    commits: list[str] = field(default_factory=list)
    cards: list[str] = field(default_factory=list)
    without: list[str] = field(default_factory=list)


def changes(old: str, new: str, run: Run = git) -> Changes:
    found = Changes(run("rev-list", "--first-parent", f"{old}..{new}").split())
    named_later: dict[str, list[str]] = {}
    nameless = []
    for commit in found.commits:  # the newest first, so a later commit can name the card of an earlier one
        text = run("show", "-s", "--format=%B", commit)
        cards = keys(text)
        for earlier in CARD_FOR.findall(text):
            named_later[earlier] = cards
        if not cards:
            cards = next((c for start, c in named_later.items() if commit.startswith(start)), [])
        if not cards and works(run, "cat-file", "-e", f"{commit}:{RULE}"):
            nameless.append(commit[:8])
        found.cards += [card for card in cards if card not in found.cards]
    found.without = nameless
    return found


@dataclass(frozen=True)
class Line:
    name: str
    good: bool
    why: str = ""
    must: bool = True


def not_approved(commits: list[str], repo: str, run: Run = git, api: Callable[[str], Any] = github) -> list[str]:
    """The changes that matter and that no person approved. Asked again here, so a status alone is never enough.

    Someone can still approve an old one: the comment "/approve ..." on its pull request counts after the merge too."""
    commits = [one for one in commits if works(run, "cat-file", "-e", f"{one}^:{APPROVAL}")]
    if not commits:
        return []
    settings = json.loads(Path("ci/review.json").read_text(encoding="utf-8"))
    who = Path(".github/CODEOWNERS").read_text(encoding="utf-8")
    missing = []
    for commit in commits:
        pulls = [one for one in api(f"repos/{repo}/commits/{commit}/pulls") if one["merge_commit_sha"] == commit]
        if pulls:
            good = approval.decide(pulls[0]["number"], repo, who, settings, api).good
        else:  # pushed without a pull request
            files = run("diff", "--name-only", "--no-renames", f"{commit}^", commit).splitlines()
            good = not approval.needs(files, settings)
        if not good:
            missing.append(f"#{pulls[0]['number']}" if pulls else commit[:8])
    return missing


def green_before(commit: str, repo: str, run: Run = git, api: Callable[[str], Any] = github) -> str:
    """The commit of develop whose CI was green before this one. What came after it is new: also a merge whose own CI
    failed, because the commit that repaired it holds it too."""
    asked = f"repos/{repo}/actions/workflows/ci.yml/runs?branch=develop&event=push&status=success&per_page=50"
    for one in api(asked)["workflow_runs"]:
        if one["head_sha"] != commit and works(run, "merge-base", "--is-ancestor", one["head_sha"], commit):
            return str(one["head_sha"])
    return f"{commit}^"


def version_at(commit: str, run: Run) -> str:
    for file, pattern in (("pyproject.toml", r'^version = "([^"]+)"'), ("package.json", r'^\s*"version": "([^"]+)"')):
        if works(run, "cat-file", "-e", f"{commit}:{file}"):
            found = re.search(pattern, run("show", f"{commit}:{file}"), re.MULTILINE)
            return found[1] if found else ""
    return ""


def scorecard(
    to: str, card: str, actor: str, repo: str, jira: Jira, run: Run = git, api: Callable[[str], Any] = github
) -> tuple[str, str, Changes, list[Line]]:
    new, old = run("rev-parse", f"origin/{COMES_FROM[to]}"), run("rev-parse", f"origin/{to}")
    forward = works(run, "merge-base", "--is-ancestor", old, new)
    brings = changes(old, new, run)
    lines = [
        Line(
            f"{COMES_FROM[to]} goes to {to}, and nothing else is in {to}",
            forward and new != old,
            "There is nothing new." if new == old else f"{to} holds commits that {COMES_FROM[to]} doesn't have.",
        )
    ]
    checks = api(f"repos/{repo}/commits/{new}/check-runs?check_name=All%20checks%20passed&filter=latest")["check_runs"]
    green = [c for c in checks if c["conclusion"] == "success" and c["app"]["slug"] == "github-actions"]
    lines.append(Line("Every check passed on this commit", bool(green), "'All checks passed' isn't green."))
    if to in NEEDS_OWNER:
        allowed = actor.casefold() in approval.owners(Path(".github/CODEOWNERS").read_text(encoding="utf-8"))
        lines.append(Line("A code owner started it", allowed, f"{actor} isn't in CODEOWNERS."))
    status = jira.status(card) if keys(card) == [card] else None
    lines.append(
        Line(f"The release card is on '{WORKING}'", same(status, WORKING), f"{card} is on '{status or 'nothing'}'.")
    )
    lines.append(Line("Every change names its card", not brings.without, f"No card in {', '.join(brings.without)}."))
    missing = not_approved(brings.commits, repo, run, api)
    lines.append(Line("A person approved every important change", not missing, f"Not approved: {', '.join(missing)}."))
    others = {one: jira.status(one) for one in brings.cards if one != card}
    waiting = [f"{k} ({s or 'missing'})" for k, s in others.items() if not any(same(s, r) for r in READY[to])]
    lines.append(Line(f"Every card is on '{READY[to][0]}' or further", not waiting, f"Not yet: {', '.join(waiting)}."))
    if to == "prod":
        version = version_at(new, run)
        fresh = bool(version) and not works(run, "rev-parse", "-q", "--verify", f"refs/tags/v{version}")
        lines.append(Line("The version number is new", fresh, f"{version or 'It'} was released before."))
    noted = "CHANGELOG.md" in run("diff", "--name-only", old, new).splitlines()
    lines.append(Line("The changelog says what is new", noted, "CHANGELOG.md didn't change.", must=False))
    lines.append(
        Line(f"Not more than {MANY} changes at once", len(brings.commits) <= MANY, f"{len(brings.commits)}.", False)
    )
    return new, old, brings, lines


def verdict(lines: list[Line]) -> tuple[int, bool]:
    score = round(100 * sum(line.good for line in lines) / len(lines))
    return score, score >= ENOUGH and all(line.good for line in lines if line.must)


def report(to: str, commit: str, brings: Changes, lines: list[Line]) -> str:
    score, good = verdict(lines)
    rows = [f"| {'✅' if o.good else '❌' if o.must else '⚠️'} | {o.name} | {'' if o.good else o.why} |" for o in lines]
    return "\n".join(
        [
            f"## {'✅ Ready for' if good else '❌ Not ready for'} {to}: {score} of 100",
            "",
            f"Commit `{commit[:8]}`, {len(brings.commits)} change(s). Cards: {', '.join(brings.cards) or 'none'}.",
            "",
            "| | Check | What is wrong |",
            "| --- | --- | --- |",
            *rows,
            "",
            f"❌ stops the step. ⚠️ lowers the score; it takes {ENOUGH}.",
        ]
    )


def move_cards(to: str, brings: Changes, jira: Jira, note: str = "", release: str = "") -> list[str]:
    """Moves each card one step on. A card a person put somewhere else stays there, and is only mentioned."""
    said = []
    if to in MOVES:
        before, after = MOVES[to]
        for card in brings.cards:
            status = jira.status(card)
            if card == release or same(status, after):
                continue
            if not same(status, before):
                said.append(f"{card} stays on '{status or 'nothing'}': it wasn't on '{before}'.")
            elif jira.move(card, after):
                jira.comment(card, f"Now in {to}. {note}".strip())
                said.append(f"{card}: {before} → {after}")
            else:
                said.append(f"{card} can't be moved to '{after}' in Jira.")
    if release and to in {"master", "main"} and jira.move(release, "Closed"):
        said.append(f"{release}: the release is finished → Closed")
    elif release:
        jira.comment(release, f"The release reached {to}. {note}".strip())
    return said


def write(name: str, text: str) -> None:
    if file := os.environ.get(name):
        with open(file, "a", encoding="utf-8") as out:
            out.write(f"{text}\n")


def main() -> int:
    options = argparse.ArgumentParser(description="From develop to production")
    options.add_argument("what", choices=["scorecard", "cards"])
    options.add_argument("--to", required=True, choices=["develop", *COMES_FROM])
    options.add_argument("--card", default="")
    options.add_argument("--from", dest="old", default="")
    options.add_argument("--commit", default="")
    options.add_argument("--note", default="")
    asked = options.parse_args()
    try:
        jira = Jira.from_environment()
        if asked.what == "cards":
            old = asked.old or green_before(asked.commit, os.environ["GITHUB_REPOSITORY"])
            said = move_cards(asked.to, changes(old, asked.commit), jira, asked.note, asked.card)
            text = "\n".join(["### Jira", "", *(f"- {one}" for one in said or ["No card had to move."])])
            good = True
        else:
            env = os.environ
            new, old, brings, lines = scorecard(
                asked.to, asked.card.strip(), env.get("GITHUB_ACTOR", ""), env["GITHUB_REPOSITORY"], jira
            )
            text, good = report(asked.to, new, brings, lines), verdict(lines)[1]
            write("GITHUB_OUTPUT", f"commit={new}\nold={old}")
    except JiraProblem as problem:
        text, good = f"::error title=Jira::{problem}", False
    print(text)
    write("GITHUB_STEP_SUMMARY", text)
    return 0 if good else 1


if __name__ == "__main__":
    raise SystemExit(main())
