// The checks before a push, tried with real Git: a bad push must never arrive.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { ACCESS, beforePush as push, install, notAMember } from "../../ci/before-push.mjs";

// Nobody asks GitHub in a test.
const beforePush = (lines, url, options) => push(lines, url, { member: () => "", ...options });
const ZERO = "0".repeat(40);
const GOOD = [{ name: "Good", steps: [[process.execPath, "-e", ""]] }];
const BAD = [{ name: "Bad", steps: [[process.execPath, "-e", "process.exit(1)"]] }];
const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));

function git(root, ...words) {
  const who = ["-c", "user.name=Test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false"];
  return spawnSync("git", [...who, ...words], { cwd: root, env, encoding: "utf8" });
}

function commit(root, name, text) {
  writeFileSync(join(root, name), text);
  git(root, "add", "-f", name);
  git(root, "commit", "-qm", name);
  return git(root, "rev-parse", "HEAD").stdout.trim();
}

function clone(t) {
  const root = mkdtempSync(join(tmpdir(), "before-push-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  git(root, "init", "-q", "-b", "develop");
  commit(root, "first.txt", "hello");
  return root;
}

const line = (sha, branch = "feature/WEBTRAK-1-x") => [`refs/heads/${branch} ${sha} refs/heads/${branch} ${ZERO}`];

test("a failed check stops the push, a good one goes on", async (t) => {
  const root = clone(t);
  const sha = commit(root, "a.txt", "a");
  await assert.rejects(beforePush(line(sha), "", { root, todo: [...GOOD, ...BAD] }), /Failed: Bad/);
  await beforePush(line(sha), "", { root, todo: GOOD });
});

test("a key stops the push, even when a later commit removed it", async (t) => {
  const root = clone(t);
  commit(root, "a.txt", `key = ${"AKIA"}${"A1B2C3D4E5F6G7H8"}`);
  const sha = commit(root, "a.txt", "nothing here");
  await assert.rejects(beforePush(line(sha), "", { root, todo: GOOD }), /Remove it from the commit/);
});

test("a private file stops the push, the example doesn't", async (t) => {
  const root = clone(t);
  await beforePush(line(commit(root, ".env.example", "x")), "", { root, todo: GOOD });
  await assert.rejects(beforePush(line(commit(root, ".env.local", "x")), "", { root, todo: GOOD }), /Remove it/);
});

test("another branch than the open one is refused", async (t) => {
  const root = clone(t);
  const sha = commit(root, "a.txt", "a");
  commit(root, "b.txt", "b");
  await assert.rejects(beforePush(line(sha), "", { root, todo: GOOD }), /isn't the branch you have open/);
});

test("deleting a branch, or commits GitHub has already, need no check", async (t) => {
  const root = clone(t);
  await beforePush(line(ZERO), "", { root, todo: BAD });
  const sha = git(root, "rev-parse", "HEAD").stdout.trim();
  git(root, "update-ref", "refs/remotes/origin/develop", sha);
  await beforePush(line(sha, "uat"), "", { root, todo: BAD });
});

test("the hook is written once, never over someone's own, and Git sends nothing when it stops", (t) => {
  const root = clone(t);
  assert.match(install(root), /are on/);
  assert.equal(install(root), "");
  git(root, "init", "-q", "--bare", "github.git");
  assert.notEqual(git(root, "push", join(root, "github.git"), "develop").status, 0); // no ci/before-push.mjs: an old branch
  assert.equal(git(join(root, "github.git"), "for-each-ref").stdout, "");
  const hook = join(root, ".git", "hooks", "pre-push");
  writeFileSync(hook, "#!/bin/sh\necho mine\n");
  assert.match(install(root), /OFF/);
  assert.match(readFileSync(hook, "utf8"), /mine/);
});

test("somebody outside the organization is stopped before anything runs", async (t) => {
  const root = clone(t);
  const sha = commit(root, "a.txt", "a");
  await assert.rejects(beforePush(line(sha), "", { root, todo: BAD, member: () => ACCESS }), /How to get access/);
});

test("who counts as a member", () => {
  const answer = (status, stdout, stderr = "", error) => notAMember(() => ({ status, stdout, stderr, error }));
  assert.equal(answer(0, "active\n"), "");
  assert.match(answer(0, "pending\n"), /invitation is waiting/);
  assert.equal(answer(1, "", "gh: Not Found (HTTP 404)"), ACCESS);
  assert.match(answer(1, "", "gh: needs read:org scope (HTTP 403)"), /gh auth refresh/);
  assert.match(answer(null, "", "", { code: "ENOENT" }), /cli\.github\.com/);
});

test("a branch names its card, and on a shared branch each commit does", async (t) => {
  const root = clone(t);
  const sha = commit(root, "a.txt", "a");
  await assert.rejects(beforePush(line(sha, "feature/x"), "", { root, todo: GOOD }), /names no Jira card[^]*git branch -m fix\/WEBTRAK-12-short-name/);
  await assert.rejects(beforePush(line(sha, "develop"), "", { root, todo: GOOD }), /each commit names its card/);
  await beforePush(line(sha, "feature/WEBTRAK-7-x"), "", { root, todo: GOOD });
});
