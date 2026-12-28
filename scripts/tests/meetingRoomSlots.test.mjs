import test from "node:test";
import assert from "node:assert/strict";

import { bookableStart, earliestFreeSlot } from "@/utils/meetingRoomSchedule";

const at = (hour, minute = 0, day = 28) => new Date(2026, 11, day, hour, minute);
const taken = (start, end) => ({ start, end, booking: { title: "Call" } });
const HALF_HOUR = 30 * 60_000;

test("a slot that has begun is offered from the next quarter hour, never from the past", () => {
  assert.deepEqual(bookableStart(at(9).getTime(), HALF_HOUR, at(8, 40)), at(9));
  assert.deepEqual(bookableStart(at(9).getTime(), HALF_HOUR, at(9, 5)), at(9, 15));
  assert.equal(bookableStart(at(9).getTime(), HALF_HOUR, at(9, 23)), null);
});

test("Book a room suggests the first time still to come, in any room", () => {
  const rooms = [{ id: 1 }, { id: 2 }];
  const byRoom = new Map([[1, [taken(at(9), at(11))]], [2, [taken(at(10), at(11))]]]);
  assert.deepEqual(earliestFreeSlot(rooms, byRoom, at(0), at(9, 5)), { room: { id: 2 }, slot: at(9, 15) });
  assert.deepEqual(earliestFreeSlot(rooms, byRoom, at(0), at(9, 40)), { room: { id: 1 }, slot: at(11) });
  assert.equal(earliestFreeSlot(rooms, byRoom, at(0, 0, 27), at(9)), null, "a day that has passed");
  assert.equal(earliestFreeSlot(rooms, new Map(), at(0), at(19, 50)), null, "after hours");
});
