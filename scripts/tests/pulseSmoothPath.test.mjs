// Run: pnpm test:unit
import test from "node:test";
import assert from "node:assert/strict";

import { monotoneSlopes, smoothPath } from "../../src/utils/pulse/smoothPath.ts";

const pts = (ys) => ys.map((y, i) => ({ x: i * 10, y }));

test("one tall level among empty ones: flat at zero, flat at the peak, so nothing overshoots", () => {
  assert.deepEqual(monotoneSlopes(pts([0, 0, 100, 0, 0])), [0, 0, 0, 0, 0]);
});

test("every control point stays between its segment's ends", () => {
  const points = pts([0, 5, 60, 62, 10, 0]);
  const segments = smoothPath(points).split("C").slice(1);
  segments.forEach((segment, i) => {
    const [c1, c2] = segment.split(" ").map((pair) => Number(pair.split(",")[1]));
    const low = Math.min(points[i].y, points[i + 1].y) - 0.11;
    const high = Math.max(points[i].y, points[i + 1].y) + 0.11;
    for (const y of [c1, c2]) assert.ok(y >= low && y <= high, `segment ${i}: ${y}`);
  });
});

test("nothing to draw gives an empty path", () => {
  assert.equal(smoothPath([]), "");
});
