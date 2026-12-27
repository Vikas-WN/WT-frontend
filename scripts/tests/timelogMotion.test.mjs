import test from "node:test";
import assert from "node:assert/strict";

import { buildDayTimeline, minutesOf, timeAt } from "../../src/utils/timelog/dayTimeline.ts";
import { dragRange } from "../../src/utils/timelog/timelineDrag.ts";
import { startWave, waveOrigin } from "../../src/utils/timelog/submitWave.ts";

const at = (hours) => hours * 60;
const range = (start, end) => ({ start: at(start), end: at(end) });
const limits = (others = [], extra = {}) => ({ others, maxLength: at(3), ...extra });
const hours = ({ start, end }) => [start / 60, end / 60];

test("moving keeps the length and lands on quarter hours", () => {
  assert.deepEqual(hours(dragRange(range(9, 10), "move", 52, limits())), [9.75, 10.75]);
  assert.deepEqual(hours(dragRange(range(9, 10), "move", 5, limits())), [9, 10], "a tiny slip changes nothing");
});

test("moving never lands on another entry, and can pass it", () => {
  const lunch = [range(11, 12)];
  const near = dragRange(range(9, 10), "move", 75, limits(lunch));
  assert.deepEqual(hours(near), [10, 11]);
  assert.equal(near.stop, "overlap");
  const beyond = dragRange(range(9, 10), "move", at(3), limits(lunch));
  assert.deepEqual([...hours(beyond), beyond.stop], [12, 13, null]);
});

test("moving can touch an entry that is off the quarter hour", () => {
  const other = [{ start: at(11) + 5, end: at(12) }];
  assert.deepEqual(dragRange(range(9, 10), "move", 70, limits(other)).end, at(11) + 5);
});

test("an edge stops at the longest entry allowed", () => {
  const longer = dragRange(range(9, 10), "end", at(5), limits());
  assert.deepEqual([...hours(longer), longer.stop], [9, 12, "cap"]);
  assert.ok(longer.over > 0);
  const earlier = dragRange(range(14, 15), "start", -at(5), limits());
  assert.deepEqual([...hours(earlier), earlier.stop], [12, 15, "cap"]);
  assert.ok(earlier.over < 0);
});

test("an edge stops at the next entry, on either side", () => {
  const others = [range(8, 9), range(11, 12)];
  const end = dragRange(range(9.5, 10), "end", at(2), limits(others));
  assert.deepEqual([...hours(end), end.stop], [9.5, 11, "overlap"]);
  const start = dragRange(range(9.5, 10), "start", -at(2), limits(others));
  assert.deepEqual([...hours(start), start.stop], [9, 10, "overlap"]);
});

test("an entry cannot be made shorter than 30 minutes, or dragged off the day", () => {
  assert.deepEqual(hours(dragRange(range(9, 11), "end", -at(4), limits())), [9, 9.5]);
  assert.deepEqual(hours(dragRange(range(9, 11), "start", at(4), limits())), [10.5, 11]);
  assert.deepEqual(hours(dragRange(range(22, 23), "move", at(5), limits())), [22.75, 23.75]);
  assert.deepEqual(hours(dragRange(range(9, 10), "move", -at(5), limits([], { window: range(8, 20) }))), [8, 9]);
});

test("with no free room the entry stays where it was", () => {
  const stuck = dragRange(range(9, 11), "move", 60, limits([range(0, 9), range(11, 24)]));
  assert.deepEqual([...hours(stuck), stuck.stop], [9, 11, "overlap"]);
});

test("a fixed window keeps its scale while an entry is dragged", () => {
  const late = [{ id: 1, start_time: "20:00", end_time: "21:00" }];
  assert.deepEqual(buildDayTimeline(late).window, range(8, 21));
  assert.deepEqual(buildDayTimeline(late, range(8, 22)).window, range(8, 22));
  assert.deepEqual(minutesOf(late[0]), range(20, 21));
  assert.equal(timeAt(at(9.25)), "09:15");
});

test("the submit wave covers only what this submit changed", () => {
  const wave = startWave("2026-12-19", [
    { id: 1, status: "DRAFT" }, { id: 2, status: "APPROVED" }, { id: 3, status: "Submitted" }, { id: 4, status: "REJECTED" },
  ]);
  const after = (id, status = "SUBMITTED") => waveOrigin({ id, status }, wave);
  assert.equal(after(1), "draft");
  assert.equal(after(2, "APPROVED"), undefined);
  assert.equal(after(3), undefined, "it was waiting already");
  assert.equal(after(4), "rejected");
  assert.equal(after(4, "REJECTED"), undefined, "still rejected, not part of the submit");
  assert.equal(after(9), "draft", "created by this submit");
  assert.equal(waveOrigin({ id: 1, status: "SUBMITTED" }, null), undefined);
});
