import assert from "node:assert/strict";
import { test } from "node:test";

import {
  BAT_REST,
  COVER_DRIVE,
  CREATURE_REST,
  EMBER,
  HELICOPTER,
  KAMEHAMEHA,
  KI_REST,
  noise,
  samplePose,
  THUNDERBOLT,
  windowed,
} from "../../src/utils/companionPose.ts";

const ACTIONS = { COVER_DRIVE, HELICOPTER, KAMEHAMEHA, THUNDERBOLT, EMBER };
const REST = { COVER_DRIVE: BAT_REST, HELICOPTER: BAT_REST, KAMEHAMEHA: KI_REST, THUNDERBOLT: CREATURE_REST, EMBER: CREATURE_REST };
// Angles may come back a whole number of turns apart and still point the same way.
const sameAngle = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180) < 1e-9;

test("every action starts and ends on its rest pose, so it hands back to idle without a jump", () => {
  for (const [name, keys] of Object.entries(ACTIONS)) {
    for (const p of [0, 1]) {
      const pose = samplePose(keys, p);
      for (const [k, v] of Object.entries(REST[name])) {
        if (k === "bat") assert.ok(sameAngle(pose[k], v), `${name}.${k} at ${p}`);
        else assert.ok(Math.abs(pose[k] - v) < 1e-9, `${name}.${k} at ${p}: ${pose[k]} vs ${v}`);
      }
    }
  }
});

test("keyframes are in order and every keyframe carries the same channels", () => {
  for (const [name, keys] of Object.entries(ACTIONS)) {
    const channels = Object.keys(keys[0].pose).sort().join();
    for (let i = 1; i < keys.length; i += 1) {
      assert.ok(keys[i].at > keys[i - 1].at, `${name} keyframe ${i} out of order`);
      assert.equal(Object.keys(keys[i].pose).sort().join(), channels, `${name} keyframe ${i} channels`);
    }
  }
});

test("poses move smoothly: no channel jumps between two frames a sixtieth of the action apart", () => {
  for (const [name, keys] of Object.entries(ACTIONS)) {
    for (let p = 0; p < 1; p += 1 / 60) {
      const a = samplePose(keys, p);
      const b = samplePose(keys, Math.min(1, p + 1 / 60));
      for (const k of Object.keys(a)) {
        // The helicopter whirl turns fast on purpose; everything else stays well under this.
        const limit = k === "bat" ? 140 : 40;
        assert.ok(Math.abs(b[k] - a[k]) <= limit, `${name}.${k} jumps ${Math.abs(b[k] - a[k])} near p=${p.toFixed(2)}`);
      }
    }
  }
});

test("sampling clamps outside 0..1 and interpolates between keyframes", () => {
  assert.deepEqual(samplePose(COVER_DRIVE, -1), samplePose(COVER_DRIVE, 0));
  assert.deepEqual(samplePose(COVER_DRIVE, 2), samplePose(COVER_DRIVE, 1));
  const mid = samplePose([{ at: 0, pose: { x: 0 } }, { at: 1, pose: { x: 10 }, ease: "linear" }], 0.25);
  assert.equal(mid.x, 2.5);
});

test("effect windows are zero outside and ramp in and out", () => {
  assert.equal(windowed(0.1, 0.2, 0.6), 0);
  assert.equal(windowed(0.7, 0.2, 0.6), 0);
  assert.equal(windowed(0.4, 0.2, 0.6), 1);
  assert.ok(windowed(0.22, 0.2, 0.6, 0.05) > 0 && windowed(0.22, 0.2, 0.6, 0.05) < 1);
});

test("flicker noise is deterministic and stays in [0, 1)", () => {
  for (let i = 0; i < 200; i += 1) {
    const n = noise(i);
    assert.equal(n, noise(i));
    assert.ok(n >= 0 && n < 1);
  }
});
