import assert from "node:assert/strict";
import { test } from "node:test";

import { changedScores, savedDraft, scoreSheetRows } from "../../src/utils/learning/scoreSheet.ts";

const IDS = ["A", "B"];
const people = [{ userId: "1", name: "First Person" }, { userId: "2", name: "Second Person" }];
const saved = { 1: { scoresJson: { A: 80 }, isCompleted: false } };
const rows = (assessment, drafts = {}) => scoreSheetRows(people, drafts[assessment], (p) => saved[p.userId], assessment, IDS);
const send = (assessment, drafts) => changedScores(people, drafts[assessment], (p) => savedDraft(saved[p.userId], assessment, IDS));

test("each assessment shows only its own marks", () => {
  assert.equal(rows("A")[1].scorePct, "80");
  assert.equal(rows("B")[1].scorePct, "");
  const typed = { A: { 2: { scorePct: "55", markCompleted: false } } };
  assert.equal(rows("A", typed)[2].scorePct, "55");
  assert.equal(rows("B", typed)[2].scorePct, "");
});

test("only rows that someone changed are sent", () => {
  assert.deepEqual(send("B", {}), { changed: [], missing: [] });
  const typed = { A: { 1: { scorePct: "80", markCompleted: false }, 2: { scorePct: "0", markCompleted: false } } };
  assert.deepEqual(send("A", typed), { changed: [{ trainee: people[1], score: 0, markCompleted: false }], missing: [] });
});

test("an empty or impossible mark is asked for, never sent as 0", () => {
  for (const scorePct of ["", " ", "101", "-1", "abc"]) {
    assert.deepEqual(send("A", { A: { 1: { scorePct, markCompleted: false } } }), { changed: [], missing: ["First Person"] });
  }
  // Typed and taken out again: back to how it was.
  assert.deepEqual(send("A", { A: { 2: { scorePct: "", markCompleted: false } } }), { changed: [], missing: [] });
});

test("completed is suggested only when every other assessment has a mark, as the server asks", () => {
  assert.equal(rows("B")[1].markCompleted, true);
  assert.equal(rows("B")[2].markCompleted, false);
  assert.equal(savedDraft(undefined, "A", ["A"]).markCompleted, true);
  assert.equal(rows("A")[1].markCompleted, false);
});
