// The rules for AI tools name files and folders. A rule about something that no longer exists sends people the wrong way.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const rules = readdirSync(new URL(".cursor/rules/", root)).map((name) => `.cursor/rules/${name}`);
const paths = (text) =>
  [...text.matchAll(/`((?:src|scripts|public|docs|config)\/[^`\s]*|[\w.]+\.(?:ts|mjs|md|json))`/g)].map((found) => found[1]).filter((path) => !/[{<*]/.test(path));

test("every tool reads the same rules", () => {
  assert.match(read("CLAUDE.md"), /^@AGENTS\.md$/m);
  assert.match(read(".cursorrules"), /AGENTS\.md/);
  assert.match(read("AGENTS.md"), /BEGIN:nextjs-agent-rules/, "Next.js keeps its own block in this file");
  assert.match(read(".cursor/rules/00-project.mdc"), /alwaysApply: true/);
});

test("every Cursor rule says what it is about and when it applies", () => {
  for (const rule of rules) {
    const head = read(rule).match(/^---\ndescription: (.+)\nglobs:(.*)\nalwaysApply: (true|false)\n---\n/);
    assert.ok(head, `${rule} has no proper header`);
    assert.ok(head[3] === "true" || head[2].trim(), `${rule} never applies`);
  }
});

/** Output folders, such as the screenshots, exist only after a run, so a fresh checkout doesn't have them. */
const isIgnored = (path) => spawnSync("git", ["check-ignore", "-q", path], { cwd: root }).status === 0;

const names = new Set(execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8" }).split("\n").map((path) => path.split("/").at(-1)));

test("the rules only name files that exist", () => {
  for (const file of ["AGENTS.md", "CLAUDE.md", ...rules]) {
    for (const path of paths(read(file))) {
      const found = path.includes("/") ? existsSync(new URL(path, root)) || isIgnored(path) : names.has(path) || path === "CLAUDE.local.md";
      assert.ok(found, `${file} names ${path}, which doesn't exist`);
    }
  }
});
