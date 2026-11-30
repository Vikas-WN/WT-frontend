import type { ReactNode } from "react";

import {
  BAT_REST,
  COVER_DRIVE,
  COVER_DRIVE_IMPACT,
  HELICOPTER,
  HELICOPTER_IMPACT,
  samplePose,
  type BatPose,
  type Keyframe,
} from "@/utils/companionPose";

import { along, Ball, Bat, bodyTransform, IDLE_HAND_LEFT, lerpPoint, SHOULDER_LEFT, SHOULDER_RIGHT, StretchArm, Trail, type Point } from "./ActionParts";
import { Arms, Legs } from "./Limbs";
import { SKIN } from "./types";

export type Shot = "drive" | "helicopter";

const SHOTS: Record<Shot, { keys: readonly Keyframe<BatPose>[]; impact: number }> = {
  drive: { keys: COVER_DRIVE, impact: COVER_DRIVE_IMPACT },
  helicopter: { keys: HELICOPTER, impact: HELICOPTER_IMPACT },
};

const BAT_TIP = 27;
const BAT_SWEET_SPOT = 19;
const GROUND = 87;

function batTip(pose: BatPose): Point {
  return along([pose.gx, pose.gy], pose.bat, BAT_TIP);
}

/** Recent bat-tip positions while the bat is moving fast, for the swing streak. */
function swingTrail(keys: readonly Keyframe<BatPose>[], p: number): Point[] {
  const now = samplePose(keys, p);
  const before = samplePose(keys, Math.max(0, p - 0.03));
  if (Math.abs(now.bat - before.bat) < 14) return [];
  const points: Point[] = [];
  for (let k = 7; k >= 0; k -= 1) points.push(batTip(samplePose(keys, Math.max(0, p - k * 0.009))));
  return points;
}

/** The ball: bowled in, struck at impact, then away along the ground (drive) or high over the bowler (helicopter). */
function ballPosition(shot: Shot, p: number): { at: Point; opacity: number; r: number } | null {
  const { keys, impact } = SHOTS[shot];
  const strike = samplePose(keys, impact);
  const contact = along([strike.gx, strike.gy], strike.bat, BAT_SWEET_SPOT);
  const c: Point = [contact[0], Math.min(contact[1], GROUND)];
  const incoming = 0.14;
  if (p < impact - incoming) return null;
  if (p <= impact) {
    const k = (p - (impact - incoming)) / incoming;
    const from: Point = shot === "drive" ? [128, 60] : [128, 82];
    return { at: lerpPoint(from, c, k), opacity: Math.min(1, k * 4), r: 3 };
  }
  const flight = shot === "drive" ? 0.3 : 0.38;
  const k = (p - impact) / flight;
  if (k >= 1) return null;
  const fade = k > 0.7 ? (1 - k) / 0.3 : 1;
  if (shot === "drive") {
    // Skims away along the ground with two shrinking hops.
    const hop = Math.abs(Math.sin(k * Math.PI * 2)) * 6 * (1 - k);
    return { at: [c[0] + k * 120, GROUND - 1 - hop], opacity: fade, r: 3 };
  }
  // Launched high and long over the bowler's head, getting smaller with distance.
  return { at: [c[0] + k * 105, c[1] - 160 * k + 62 * k * k], opacity: fade, r: 3 - k };
}

export interface CricketerProps {
  /** Action progress 0..1, or null at rest. */
  progress: number | null;
  shot: Shot;
  sleeve: string;
  legs: { trouser: string; shoe: string; line: string };
  /** Jersey and everything printed on it. */
  torso: ReactNode;
  /** The head with hair, cap and face. */
  head: ReactNode;
}

/**
 * A batter: at rest the bat is held upright in the right hand; during the signature shot both hands grip the handle
 * (arms stretch from the shoulders to the grip), the bat follows the choreography in companionPose.ts, and the ball is
 * bowled in, struck and sent away. The whole figure leans and strides with the shot.
 */
export function Cricketer({ progress, shot, sleeve, legs, torso, head }: CricketerProps) {
  if (progress === null) {
    return (
      <>
        <Legs {...legs} />
        {torso}
        <Arms sleeve={sleeve} hand={SKIN.light} handLine={SKIN.line} />
        <Bat grip={[BAT_REST.gx, BAT_REST.gy]} angle={BAT_REST.bat} />
        {head}
      </>
    );
  }

  const { keys } = SHOTS[shot];
  const pose = samplePose(keys, progress);
  const grip: Point = [pose.gx, pose.gy];
  // Left hand above the right on the handle, easing in from where it hangs at rest.
  const leftHand = lerpPoint(IDLE_HAND_LEFT, along(grip, pose.bat, -5.5), pose.lh);
  const ball = ballPosition(shot, progress);

  return (
    <>
      <g transform={bodyTransform(pose)}>
        <Legs {...legs} />
        {torso}
        <Trail points={swingTrail(keys, progress)} color="#fff3d6" width={6} />
        {/* The bat passes behind the head; the arms are drawn over it, elbows sagging below the chin. */}
        <Bat grip={grip} angle={pose.bat} />
        {head}
        <StretchArm from={SHOULDER_RIGHT} to={grip} sleeve={sleeve} bend={grip[0] < SHOULDER_RIGHT[0] ? -11 : 4} />
        <StretchArm from={SHOULDER_LEFT} to={leftHand} sleeve={sleeve} bend={leftHand[0] > SHOULDER_LEFT[0] ? 7 : -4} />
      </g>
      {ball ? <Ball at={ball.at} opacity={ball.opacity} r={ball.r} /> : null}
    </>
  );
}

