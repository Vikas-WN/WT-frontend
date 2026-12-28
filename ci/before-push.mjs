/**
 * Checks before anything leaves this computer. Git runs it on every push, so it works the same in WebStorm, IntelliJ,
 * VS Code, Cursor and a terminal. A push that fails here never reaches GitHub.
 *
 *   node ci/before-push.mjs --install     switch it on (`pnpm install` and `pnpm dev` do it by themselves)
 *   node ci/before-push.mjs --now         run the checks without pushing
 *
 * The backend has the same in ci/before_push.py. It needs only Node itself.
 */
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MARK = "WebTrak: checks before a push";
const NOTHING = "0".repeat(40);
const SHARED = new Set(["develop", "uat", "prod", "main", "master"]);
// Git tells its hooks which repository they run in. The tests make repositories of their own and must not see that.
const CLEAN = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));

const KEYS = {
  "a private key": /-----BEGIN[ A-Z0-9_-]{0,40}PRIVATE KEY/,
  "an AI provider's key": /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{32,}/,
  "a Google key": /\bAIza[\w-]{35}|\bGOCSPX-[\w-]{20,}/,
  "a GitHub token": /\bgh[pousr]_[A-Za-z0-9]{36}|\bgithub_pat_\w{60,}/,
  "an AWS key": /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,
  "a Slack token": /\bxox[abprs]-[\w-]{20,}/,
};
const PRIVATE_FILE = /(^|\/)\.env(\.(?!example$)[^/]*)?$|\.(pem|p12|pfx|dump)$|(^|\/)id_(rsa|ed25519)$/;

const ORGANIZATION = "gowebknot";
const CARD = /(?<![A-Za-z0-9-])WEBTRAK-[1-9]\d{0,6}(?!\d)/; // the same as in ci/jira.py
export const ACCESS = `Only members of https://github.com/${ORGANIZATION} work on WebTrak. How to get access:
  1. Ask your manager who gives access to WebTrak, and write to that person: "Access request: WebTrak on GitHub".
  2. Say your name, your GitHub name, your manager, which repository you need, and why.
  3. Accept the invitation that GitHub sends you, then push again.`;

const say = (text) => process.stderr.write(`${text}\n`); // IDEs show what a hook writes here

class Stop extends Error {}

function git(root, ...words) {
  const done = spawnSync("git", words, { cwd: root, env: CLEAN, encoding: "utf8", maxBuffer: 1024 ** 3 });
  if (done.status !== 0) throw new Stop(`git ${words[0]} failed. ${done.stderr ?? done.error ?? ""}`.trim());
  return done.stdout;
}

/** What this push brings that no branch on GitHub has yet, as far as this computer knows. */
function newCommits(root, local, remote) {
  const known = ["--not", "--remotes"];
  if (remote !== NOTHING) {
    const exists = spawnSync("git", ["cat-file", "-e", `${remote}^{commit}`], { cwd: root, env: CLEAN });
    if (exists.status === 0) known.push(remote);
  }
  return git(root, "rev-list", local, ...known).split("\n").filter(Boolean);
}

/** Keys and private files in the new commits, also when a later commit removed them. Names the place, never the value. */
function privateThings(root, commits) {
  const found = new Set();
  for (const commit of commits) {
    let file = "";
    for (const line of git(root, "show", "--format=", "-U0", "--no-color", "--no-ext-diff", commit).split("\n")) {
      if (line.startsWith("+++ ")) file = line.slice(6).trim();
      else if (line.startsWith("+")) {
        for (const [kind, pattern] of Object.entries(KEYS)) {
          if (pattern.test(line)) found.add(`${file} holds ${kind} (commit ${commit.slice(0, 8)})`);
        }
      }
    }
    for (const name of git(root, "show", "--format=", "--name-only", "--diff-filter=AM", commit).split("\n")) {
      if (PRIVATE_FILE.test(name)) found.add(`${name} is a private file (commit ${commit.slice(0, 8)})`);
    }
  }
  return [...found].sort();
}

/** Why this person may not push, or nothing. GitHub itself decides; its own tool `gh` asks it. */
export function notAMember(ask = spawnSync) {
  const words = ["api", `user/memberships/orgs/${ORGANIZATION}`, "--jq", ".state"];
  const done = ask("gh", words, { env: CLEAN, encoding: "utf8", timeout: 30_000 });
  if (done.error?.code === "ENOENT") {
    return "GitHub's tool is missing, so nobody knows who you are. Install it from https://cli.github.com, then run: gh auth login";
  }
  if (done.error) return "GitHub didn't answer. Try again in a minute.";
  const state = done.stdout.trim();
  if (done.status === 0 && state === "active") return "";
  if (state === "pending") {
    return `Your invitation is waiting. Accept it at https://github.com/orgs/${ORGANIZATION}/invitation and push again.`;
  }
  if (done.stderr.includes("HTTP 404") || (done.stderr.includes("HTTP 403") && !done.stderr.includes("scope"))) return ACCESS;
  return "GitHub couldn't say who you are. Run: gh auth login (or: gh auth refresh -s read:org)";
}

/** The name of a working branch that names no Jira card: its pull request couldn't be merged (ci/jira.py). */
function branchWithoutCard(target) {
  const branch = target.replace(/^refs\/heads\//, "");
  return branch !== target && !SHARED.has(branch) && !CARD.test(branch) ? branch : "";
}

/** New commits that no Jira card belongs to. A card in the name of the branch counts for all of them. */
function withoutCard(root, commits, branch) {
  if (CARD.test(branch)) return [];
  return commits.flatMap((commit) => {
    const [parents, subject, text] = git(root, "show", "-s", "--format=%P%x00%s%x00%B", commit).split("\0");
    return parents.split(" ").length > 1 || CARD.test(text) ? [] : [`${commit.slice(0, 8)} ${subject}`];
  });
}

const tool = (path, ...words) => [process.execPath, join(ROOT, "node_modules", ...path.split("/")), ...words];

function checks() {
  const tests = ["--experimental-strip-types", "--no-warnings", "--import", "./scripts/tests/alias.mjs", "--test", "scripts/tests/*.test.mjs"];
  return [
    { name: "Types", steps: [tool("next/dist/bin/next", "typegen"), tool("typescript/bin/tsc", "--noEmit")] },
    { name: "Lint", steps: [tool("eslint/bin/eslint.js", "src", "--quiet")] },
    { name: "Tests", steps: [[process.execPath, ...tests]] },
  ];
}

function run(root, [command, ...words]) {
  return new Promise((done) => {
    let text = "";
    const child = spawn(command, words, { cwd: root, env: { ...CLEAN, NEXT_TELEMETRY_DISABLED: "1" }, timeout: 900_000 });
    child.stdout.on("data", (part) => (text += part));
    child.stderr.on("data", (part) => (text += part));
    child.on("error", (problem) => done({ good: false, text: String(problem) }));
    child.on("close", (code) => done({ good: code === 0, text }));
  });
}

/** Runs everything at the same time. Returns the names of what failed. */
async function runAll(root, todo) {
  const results = await Promise.all(todo.map(async ({ name, steps }) => {
    const started = Date.now();
    let result = { good: true, text: "" };
    for (const step of steps) {
      result = await run(root, step);
      if (!result.good) break;
    }
    say(`  ${result.good ? "ok    " : "FAILED"}  ${name} (${Math.round((Date.now() - started) / 1000)} s)`);
    if (result.good) return null;
    const lines = result.text.trim().split("\n");
    const failures = name === "Tests" ? lines.filter((line) => /^\s*✖/.test(line)) : [];
    say((failures.length ? failures : lines).slice(-25).map((line) => `          ${line}`).join("\n"));
    return name;
  }));
  return results.filter(Boolean);
}

function accepted(url, branch) {
  const repo = /github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/.exec(url)?.[1];
  if (!repo || SHARED.has(branch)) return "Push accepted: every check passed.";
  return `Push accepted: every check passed. Create the pull request by visiting: https://github.com/${repo}/compare/develop...${encodeURI(branch)}?expand=1`;
}

export async function beforePush(lines, url, { root = ROOT, todo, member = notAMember } = {}) {
  const head = git(root, "rev-parse", "HEAD").trim();
  const fresh = new Set();
  let branch = "";
  for (const line of lines) {
    const [, local, target, remote] = line.trim().split(/\s+/);
    if (local === NOTHING) continue; // a branch or tag is deleted: there is nothing to check
    const commits = newCommits(root, local, remote);
    if (!commits.length) continue; // GitHub has these commits already, for example when develop goes on to uat
    if (git(root, "rev-parse", `${local}^{commit}`).trim() !== head) {
      throw new Stop(`${target.split("/").slice(2).join("/")} isn't the branch you have open, so it can't be checked. Open it first.`);
    }
    const wrong = branchWithoutCard(target);
    if (wrong) {
      throw new Stop(`The branch '${wrong}' names no Jira card, so its pull request could not be merged. Give it the number of your card, then push again:\n\n  git branch -m fix/WEBTRAK-12-short-name\n  git push -u origin HEAD\n`);
    }
    commits.forEach((commit) => fresh.add(commit));
    branch = target.replace(/^refs\/heads\//, "");
  }
  if (!fresh.size) return;
  const refused = member();
  if (refused) throw new Stop(refused);

  say(`Checking ${fresh.size} new commit(s) before the push. It takes about half a minute.`);
  const found = privateThings(root, [...fresh]);
  if (found.length) {
    say(found.map((one) => `  FAILED  ${one}`).join("\n"));
    throw new Stop("Remove it from the commit itself, a new commit isn't enough. Did it leave this computer before? Replace it.");
  }
  const nameless = withoutCard(root, [...fresh], branch);
  if (nameless.length) {
    say(nameless.map((one) => `  FAILED  no Jira card: ${one}`).join("\n"));
    throw new Stop("On a shared branch each commit names its card: 'WEBTRAK-12: what changes'.");
  }
  if (!todo && !existsSync(join(root, "node_modules", "next"))) throw new Stop("The packages aren't installed here. Run: pnpm install");
  if (git(root, "status", "--porcelain").trim()) {
    say("  Note: you have changes that aren't committed. They are checked too, but not pushed.");
  }
  const failed = await runAll(root, todo ?? checks());
  if (failed.length) throw new Stop(`Failed: ${failed.join(", ")}. Fix it, commit and push again.`);
  say(`\n${accepted(url, branch)}`);
}

/** Writes the hook. Returns a sentence when there is something to say. */
export function install(root = ROOT) {
  const folder = spawnSync("git", ["rev-parse", "--git-path", "hooks"], { cwd: root, env: CLEAN, encoding: "utf8" });
  if (folder.status !== 0) return ""; // not a clone, such as inside a container
  const hook = join(resolve(root, folder.stdout.trim()), "pre-push");
  const old = existsSync(hook) ? readFileSync(hook, "utf8") : "";
  if (old && !old.includes(MARK) && !old.includes("pre-commit")) {
    return `The checks before a push are OFF: ${hook} is a hook of your own. Call \`node ci/before-push.mjs "$@"\` from it.`;
  }
  const text = `#!/bin/sh
# ${MARK}. Written by ci/before-push.mjs --install, for terminals and every IDE.
cd "$(git rev-parse --show-toplevel)" || exit 1
if [ ! -f ci/before-push.mjs ]; then
  echo "PUSH STOPPED, nothing was sent. This branch is too old for the checks. Merge develop into it first." >&2
  exit 1
fi
# An IDE started from the Dock or the start menu often doesn't know where Node is, so its place is written here.
for node in "${process.execPath.replaceAll("\\", "/")}" "$(command -v node)" /opt/homebrew/bin/node /usr/local/bin/node "$HOME/.volta/bin/node"; do
  if [ -n "$node" ] && [ -x "$node" ]; then exec "$node" ci/before-push.mjs "$@"; fi
done
echo "PUSH STOPPED, nothing was sent. Node wasn't found. Run: pnpm install" >&2
exit 1
`;
  if (old === text) return "";
  mkdirSync(dirname(hook), { recursive: true });
  writeFileSync(hook, text);
  chmodSync(hook, 0o755);
  return "The checks before a push are on, in this terminal and in every IDE.";
}

async function main() {
  const words = process.argv.slice(2);
  if (words[0] === "--install") {
    const text = install();
    if (text) console.log(text);
    return;
  }
  if (words[0] === "--now") {
    const failed = await runAll(ROOT, checks());
    say(failed.length ? `\nFailed: ${failed.join(", ")}.` : "\nEvery check passed.");
    process.exitCode = failed.length ? 1 : 0;
    return;
  }
  try {
    await beforePush(readFileSync(0, "utf8").split("\n").filter((line) => line.trim()), words[1] ?? "");
  } catch (problem) {
    say(`\nPUSH STOPPED, nothing was sent. ${problem instanceof Stop ? problem.message : problem.stack}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) await main();
