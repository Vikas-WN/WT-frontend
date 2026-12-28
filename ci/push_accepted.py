"""Says "Push accepted" with the link to open a pull request. The same file is in both repositories.

On your computer it is the last step of the pre-push hook, which stops at the first failure. On GitHub it gets the results in CHECKS.
"""

from __future__ import annotations

import json
import os
import re
import sys
from urllib.parse import quote

SHARED = {"develop", "uat", "prod", "master", "main"}


def repository(remote: str) -> str:
    """owner/name out of a GitHub address, or nothing."""
    match = re.search(r"github\.com[:/]([\w.-]+/[\w.-]+?)(?:\.git)?/?$", remote)
    return match[1] if match else ""


def message(repo: str, branch: str, failed: list[str], pull_request: str = "") -> str:
    if failed:
        return f"Push not accepted. Failed: {', '.join(failed)}. Fix it and push again."
    if not repo or branch in SHARED:
        return "Push accepted: every check passed."
    if pull_request.startswith("https://github.com/"):
        return f"Push accepted: every check passed. Your pull request: {pull_request}"
    link = f"https://github.com/{repo}/compare/develop...{quote(branch)}?expand=1"
    return f"Push accepted: every check passed. Create the pull request by visiting: {link}"


def main() -> int:
    env = os.environ
    checks = json.loads(env.get("CHECKS") or "{}")
    failed = [name for name, check in checks.items() if check["result"] != "success"]
    repo = env.get("GITHUB_REPOSITORY") or repository(env.get("PRE_COMMIT_REMOTE_URL", ""))
    branch = env.get("BRANCH") or env.get("PRE_COMMIT_REMOTE_BRANCH", "").removeprefix("refs/heads/")
    text = message(repo, branch, failed, env.get("PULL_REQUEST", ""))
    print(text)
    if summary := env.get("GITHUB_STEP_SUMMARY"):
        print(f"::{'error' if failed else 'notice'} title=Push checks::{text}")
        with open(summary, "a", encoding="utf-8") as file:
            file.write(f"### {'❌' if failed else '✅'} {text}\n")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
