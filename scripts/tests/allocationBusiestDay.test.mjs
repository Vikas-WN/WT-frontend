import assert from "node:assert/strict";
import { test } from "node:test";

import { firstDayWithRoom, noRoomError, usedPercentInDates } from "../../src/utils/allocationFormCheck.ts";

const on = (id, percent, start_date, end_date, project_code = `P${id}`) => ({ id, project_code, allocated_percent: percent, start_date, end_date });
const january = on(1, 50, "01/01/2027", "31/01/2027");
const february = on(2, 50, "01/02/2027", "28/02/2027");
const used = (rows, start = "01/01/2027", end = "28/02/2027", editing) => usedPercentInDates(rows, start, end, editing);

test("projects one after the other don't add up", () => {
  assert.equal(used([january, february]), 50);
});

test("projects at the same time do, also when they share a single day", () => {
  assert.equal(used([january, on(3, 25, "15/01/2027", "15/02/2027")]), 75);
  assert.equal(used([january, on(3, 50, "31/01/2027", "28/02/2027")]), 100);
  assert.equal(used([january, february, on(3, 25, "20/02/2027", "20/03/2027")]), 75);
});

test("only the chosen dates count, first and last day included", () => {
  assert.equal(used([january], "31/01/2027", "10/02/2027"), 50);
  assert.equal(used([february], "10/01/2027", "01/02/2027"), 50);
  assert.equal(used([january, february], "01/03/2027", "31/03/2027"), 0);
});

test("without an end date everything from the start on counts", () => {
  assert.equal(used([on(1, 60, "01/06/2026", null), on(2, 30, "01/06/2028", null)], "01/01/2027", null), 90);
  assert.equal(used([on(1, 60, "01/06/2026", "")], "01/01/2027", "31/01/2027"), 60);
});

test("an edited allocation doesn't count itself, only itself", () => {
  const other = on(2, 40, "01/01/2027", "28/02/2027");
  assert.equal(used([january, other], undefined, undefined, "1"), 40);
  // Moved to dates it wasn't in before: its old share must not make someone else's look smaller.
  assert.equal(used([january, on(3, 80, "01/02/2027", "28/02/2027")], "01/02/2027", "28/02/2027", "1"), 80);
});

test("free capacity, ended and replaced allocations don't count", () => {
  assert.equal(used([on(1, 100, "01/01/2027", null, "BENCH"), { ...january, record_status: "SUPERSEDED" }, { ...january, status: "ENDED" }]), 0);
});

test("the form says from which day there is room", () => {
  assert.equal(firstDayWithRoom([january, on(3, 100, "01/03/2027", "31/03/2027")], "10/01/2027", 100), "01/04/2027");
  assert.equal(firstDayWithRoom([january, on(3, 50, "01/03/2027", "31/03/2027")], "10/01/2027", 50), "01/02/2027");
  assert.match(noRoomError(100, "01/02/2027"), /Only 0% is free.*room from 01\/02\/2027/);
});

test("something without an end date is named as the reason", () => {
  assert.equal(firstDayWithRoom([on(1, 100, "01/01/2027", null)], "10/01/2027", 100), null);
  assert.match(noRoomError(100, null), /end date/);
});

test("the allocation being edited is not in its own way", () => {
  assert.equal(firstDayWithRoom([on(1, 100, "01/01/2027", null), january], "10/01/2027", 100, "1"), "01/02/2027");
});
