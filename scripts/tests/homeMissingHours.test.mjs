import assert from "node:assert/strict";
import { test } from "node:test";

import { daysToCheck, groupMissingDays } from "../../src/utils/home/missingHours.ts";

const day = (over) => ({ date: new Date(2026, 9, 5), usualHours: 8, loggedHours: 0, draftHours: 0, rejected: false, ...over });

test("looks from last week's Monday up to yesterday, never at today", () => {
  const days = daysToCheck(new Date(2026, 9, 14, 15, 30)); // a Wednesday
  assert.equal(days[0].toDateString(), new Date(2026, 9, 5).toDateString());
  assert.equal(days.at(-1).toDateString(), new Date(2026, 9, 13).toDateString());
  assert.equal(days.length, 9);
});

test("on a Sunday the week that is ending counts as this week", () => {
  const days = daysToCheck(new Date(2026, 9, 18));
  assert.equal(days[0].toDateString(), new Date(2026, 9, 5).toDateString());
  assert.equal(days.length, 13);
});

test("days off and full days are not missing", () => {
  const out = groupMissingDays([day({ usualHours: 0 }), day({ loggedHours: 8 }), day({ usualHours: 4, loggedHours: 4 })]);
  assert.deepEqual(out, { rejected: [], draft: [], missing: [] });
});

test("each short day is in one group: sent back, then draft, then missing", () => {
  const out = groupMissingDays([day({ rejected: true, draftHours: 2 }), day({ draftHours: 8 }), day({ loggedHours: 5 }), day({})]);
  assert.deepEqual([out.rejected.length, out.draft.length, out.missing.length], [1, 1, 2]);
});
