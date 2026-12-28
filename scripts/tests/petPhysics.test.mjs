import assert from "node:assert/strict";
import { test } from "node:test";

import { clampX, floorY, freeSpans, lookOffset, nearestFree, pickWanderTarget, pinFraction, pinnedX, stepFalling, stepWalk, throwVelocity, worldWithin } from "../../src/utils/petPhysics.ts";

const world = { width: 1000, height: 700, size: 64, margin: 8, floorGap: 12 };

test("pinning stays relative to the available area as the sidebar and viewport change", () => {
  const desktop = { ...world, insetLeft: 232 };
  const rail = { ...world, insetLeft: 60 };
  const phone = { ...world, width: 390 };
  assert.equal(pinFraction(-15, desktop), 0);
  assert.equal(pinFraction(1024, desktop), 1);
  assert.equal(pinnedX(0, desktop), 240);
  assert.equal(pinnedX(0, rail), 68);
  assert.equal(pinnedX(1, phone), 318);
  assert.equal(pinnedX(pinFraction(584, desktop), phone), 163);
  assert.equal(pinFraction(4, { ...world, width: 48 }), 0);
});

test("dragging, throwing and wandering keep the companion clear of navigation", () => {
  const desktop = { ...world, insetLeft: 232 };
  assert.equal(clampX(9, desktop), 240);
  assert.equal(pickWanderTarget(840, desktop, () => 0), 240);
  const thrown = stepFalling({ x: 241, y: 10, vx: -2000, vy: 0 }, 1 / 60, desktop);
  assert.equal(thrown.body.x, 240);
  assert.ok(thrown.body.vx > 0);
});

function settle(body) {
  let b = body;
  for (let i = 0; i < 600; i += 1) {
    const r = stepFalling(b, 1 / 60, world);
    b = r.body;
    if (r.resting) return { body: b, steps: i };
  }
  return { body: b, steps: 600 };
}

test("a dropped pet falls, bounces and comes to rest on the floor", () => {
  const { body, steps } = settle({ x: 400, y: 100, vx: 0, vy: 0 });
  assert.equal(body.y, floorY(world));
  assert.equal(body.vy, 0);
  assert.ok(steps < 600, "should settle within ten seconds");
});

test("it never leaves the window, even when thrown hard", () => {
  let b = { x: 500, y: 300, vx: 2600, vy: -2600 };
  for (let i = 0; i < 300; i += 1) {
    b = stepFalling(b, 1 / 60, world).body;
    assert.ok(b.x >= world.margin && b.x <= world.width - world.size - world.margin, `x=${b.x}`);
    assert.ok(b.y >= 0 && b.y <= floorY(world), `y=${b.y}`);
  }
});

test("a throw slides a little and stops", () => {
  const { body } = settle({ x: 100, y: floorY(world), vx: 900, vy: 0 });
  assert.ok(body.x > 100 && body.x <= world.width);
  assert.equal(body.vx, 0);
});

test("walking arrives exactly and reports direction", () => {
  const first = stepWalk(100, 300, 60, 0.5);
  assert.equal(first.direction, 1);
  assert.equal(first.arrived, false);
  assert.equal(stepWalk(299, 300, 60, 0.5).arrived, true);
  assert.equal(stepWalk(300, 100, 60, 0.1).direction, -1);
});

test("wander targets stay inside the window and are not right next to the pet", () => {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 50; i += 1) {
    const t = pickWanderTarget(500, world, random);
    assert.ok(t >= world.margin && t <= world.width - world.size - world.margin);
  }
  assert.equal(pickWanderTarget(0, { ...world, width: 60 }, () => 0.5), world.margin);
});

test("throw velocity comes from recent movement only, and is capped", () => {
  const samples = [{ x: 0, y: 0, t: 0 }, { x: 10, y: 0, t: 500 }, { x: 60, y: 0, t: 540 }, { x: 110, y: 0, t: 580 }];
  const v = throwVelocity(samples, 600);
  assert.ok(v.vx > 1000 && v.vx < 2600, String(v.vx));
  assert.deepEqual(throwVelocity(samples, 5000), { vx: 0, vy: 0 });
  assert.equal(throwVelocity([{ x: 0, y: 0, t: 0 }, { x: 9999, y: 0, t: 10 }], 20).vx, 2600);
});

test("eyes look towards the pointer, gently, and are still when it is on top of the pet", () => {
  const right = lookOffset({ x: 100, y: 100 }, { x: 400, y: 100 });
  assert.ok(right.x > 2 && Math.abs(right.y) < 0.01);
  assert.deepEqual(lookOffset({ x: 5, y: 5 }, { x: 5, y: 5 }), { x: 0, y: 0 });
  const near = lookOffset({ x: 0, y: 0 }, { x: 20, y: 0 });
  assert.ok(near.x < right.x);
});

test("clampX keeps a position in range", () => {
  assert.equal(clampX(-50, world), world.margin);
  assert.equal(clampX(5000, world), world.width - world.size - world.margin);
});

test("it stands beside controls, as close as possible to where it wants to be", () => {
  const covers = (x, control) => x < control.right && x + world.size > control.left;
  const save = { left: 880, right: 960 };
  const pages = { left: 700, right: 820 };
  const spans = freeSpans(world, [save, pages]);
  const spot = nearestFree(928, spans);
  assert.equal(spot, 630);
  for (const control of [save, pages]) assert.ok(!covers(spot, control));
  assert.equal(nearestFree(300, spans), 300, "a free spot is kept");
  assert.equal(nearestFree(928, freeSpans(world, [])), 928, "nothing in the way: the pin holds");
});

test("a floor full of controls leaves nowhere to stand", () => {
  assert.equal(nearestFree(500, freeSpans(world, [{ left: 0, right: 1000 }])), null);
  assert.equal(nearestFree(500, freeSpans(world, [{ left: 0, right: 480 }, { left: 520, right: 1000 }])), null);
});

test("wandering stays inside the free stretch it is in", () => {
  const [span] = freeSpans(world, [{ left: 600, right: 700 }]);
  const within = worldWithin(world, span);
  for (const random of [0, 0.5, 1]) {
    const x = pickWanderTarget(300, within, () => random);
    assert.ok(x >= span.left && x <= span.right, `x=${x}`);
  }
});
