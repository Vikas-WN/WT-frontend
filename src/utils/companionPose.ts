/**
 * Signature-action choreography for the desk companions, as plain numbers: no React, no imports, so it can be
 * unit-tested directly. Each action is a list of keyframes over progress 0..1 (the action lasts ACTION_MS); a pose
 * between two keyframes is eased with the later keyframe's curve. Every action starts and ends on the character's
 * rest pose, so it hands back to idle without a jump.
 *
 * Coordinates are the companions' 96×96 SVG space (ground at y≈89, shoulders at (30,58) and (66,58)). Angles are
 * degrees, clockwise, 0 = pointing right (+x), 90 = pointing down.
 */

export const ACTION_MS = 2200;

export type Ease = "linear" | "in" | "out" | "inOut" | "snap";

const EASES: Record<Ease, (t: number) => number> = {
  linear: (t) => t,
  in: (t) => t * t * t,
  out: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  // A fast strike: most of the travel happens early, then it settles.
  snap: (t) => 1 - (1 - t) ** 5,
};

export type PoseValues = Record<string, number>;
export interface Keyframe<P extends PoseValues> {
  at: number;
  pose: P;
  /** Curve used to arrive at this keyframe from the previous one. */
  ease?: Ease;
}

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

/** The pose at progress `p`, interpolated between the surrounding keyframes. Keyframes must be sorted by `at`. */
export function samplePose<P extends PoseValues>(keys: readonly Keyframe<P>[], p: number): P {
  const t = clamp01(p);
  if (t <= keys[0].at) return { ...keys[0].pose };
  for (let i = 1; i < keys.length; i += 1) {
    const b = keys[i];
    if (t <= b.at) {
      const a = keys[i - 1];
      const span = b.at - a.at;
      const k = span <= 0 ? 1 : EASES[b.ease ?? "inOut"]((t - a.at) / span);
      const out = {} as P;
      for (const name of Object.keys(a.pose) as (keyof P)[]) {
        out[name] = (a.pose[name] + (b.pose[name] - a.pose[name]) * k) as P[keyof P];
      }
      return out;
    }
  }
  return { ...keys[keys.length - 1].pose };
}

/** 0 outside [from, to], ramping up over `fade` at the start and down over `fade` at the end. */
export function windowed(p: number, from: number, to: number, fade = 0.05): number {
  if (p <= from || p >= to) return 0;
  return Math.min(1, (p - from) / fade, (to - p) / fade);
}

/** Small deterministic pseudo-random in [0,1) for flicker that stays identical for the same frame. */
export function noise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// --- Cricket: right-hand grip (gx, gy), bat angle, left hand on the handle (lh 0..1), body lean/shift/crouch -------

export type BatPose = { gx: number; gy: number; bat: number; lh: number; lean: number; shift: number; crouch: number };

/** Rest matches the idle drawing: bat held upright in the right hand at the hip, left arm hanging free. */
export const BAT_REST: BatPose = { gx: 73, gy: 72, bat: -76, lh: 0, lean: 0, shift: 0, crouch: 0 };

/*
 * Chibi proportions: the head covers everything above y≈64 between x≈26 and x≈70, so raised hands work at the sides of
 * the head (backlift on the right, follow-through on the left) and the bat passes behind the head, never over the face.
 */

/** Virat's cover drive: high backlift, a stride into the drive, bat through the line, held high follow-through. */
export const COVER_DRIVE: readonly Keyframe<BatPose>[] = [
  { at: 0, pose: BAT_REST },
  { at: 0.12, pose: { gx: 64, gy: 71, bat: 100, lh: 1, lean: 0, shift: 0, crouch: 0.5 }, ease: "inOut" },
  { at: 0.3, pose: { gx: 77, gy: 57, bat: -58, lh: 1, lean: -4, shift: -1, crouch: 0 }, ease: "inOut" },
  { at: 0.38, pose: { gx: 78, gy: 55, bat: -66, lh: 1, lean: -4, shift: -1, crouch: 0.5 }, ease: "out" },
  { at: 0.5, pose: { gx: 66, gy: 73, bat: 84, lh: 1, lean: 6, shift: 3, crouch: 2.5 }, ease: "in" },
  { at: 0.62, pose: { gx: 19, gy: 56, bat: -96, lh: 1, lean: 5, shift: 3, crouch: 1 }, ease: "snap" },
  { at: 0.84, pose: { gx: 19, gy: 55, bat: -100, lh: 1, lean: 4, shift: 3, crouch: 1 }, ease: "linear" },
  { at: 1, pose: BAT_REST, ease: "inOut" },
];
export const COVER_DRIVE_IMPACT = 0.5;

/** Dhoni's helicopter shot: short backlift, low strike at a yorker, then the wrists whip the bat round in a full circle. */
export const HELICOPTER: readonly Keyframe<BatPose>[] = [
  { at: 0, pose: BAT_REST },
  { at: 0.12, pose: { gx: 64, gy: 71, bat: 100, lh: 1, lean: 0, shift: 0, crouch: 0.5 }, ease: "inOut" },
  { at: 0.26, pose: { gx: 77, gy: 58, bat: -80, lh: 1, lean: -2, shift: 0, crouch: 0.5 }, ease: "inOut" },
  { at: 0.42, pose: { gx: 63, gy: 75, bat: 96, lh: 1, lean: 3, shift: 1, crouch: 3 }, ease: "in" },
  // The whirl: one and a half turns anticlockwise around the wrists, hands rising beside the head.
  { at: 0.72, pose: { gx: 80, gy: 50, bat: -444, lh: 1, lean: -3, shift: 1, crouch: -1 }, ease: "snap" },
  { at: 0.86, pose: { gx: 80, gy: 49, bat: -450, lh: 1, lean: -3, shift: 1, crouch: -1 }, ease: "linear" },
  // Back to rest the short way round: -436 points the same way as BAT_REST's -76.
  { at: 1, pose: { ...BAT_REST, bat: -436 }, ease: "inOut" },
];
export const HELICOPTER_IMPACT = 0.42;

// --- Goku: two hand positions, body ------------------------------------------------------------------------------

export type KiPose = { lx: number; ly: number; rx: number; ry: number; lean: number; shift: number; crouch: number };

export const KI_REST: KiPose = { lx: 23, ly: 73, rx: 73, ry: 73, lean: 0, shift: 0, crouch: 0 };

export const KAMEHAMEHA: readonly Keyframe<KiPose>[] = [
  { at: 0, pose: KI_REST },
  // Hands cupped together at the left hip, body coiled.
  { at: 0.16, pose: { lx: 19, ly: 67, rx: 23, ry: 71, lean: -6, shift: -2, crouch: 2.5 }, ease: "inOut" },
  { at: 0.52, pose: { lx: 18, ly: 66, rx: 22, ry: 70, lean: -7, shift: -2, crouch: 3 }, ease: "linear" },
  // Thrust both palms forward.
  { at: 0.6, pose: { lx: 84, ly: 60, rx: 84, ry: 66, lean: 6, shift: 3, crouch: 1 }, ease: "snap" },
  { at: 0.86, pose: { lx: 85, ly: 60, rx: 85, ry: 66, lean: 6, shift: 3, crouch: 1 }, ease: "linear" },
  { at: 1, pose: KI_REST, ease: "inOut" },
];
export const KI_CHARGE = { from: 0.14, to: 0.62 } as const;
export const KI_BEAM = { from: 0.58, to: 0.9 } as const;

// --- Pikachu and Charmander: body squash and lean -------------------------------------------------------------------

export type CreaturePose = { lean: number; shift: number; squash: number; ears: number };

export const CREATURE_REST: CreaturePose = { lean: 0, shift: 0, squash: 0, ears: 0 };

export const THUNDERBOLT: readonly Keyframe<CreaturePose>[] = [
  { at: 0, pose: CREATURE_REST },
  { at: 0.2, pose: { lean: 0, shift: 0, squash: 0.08, ears: -14 }, ease: "inOut" },
  { at: 0.42, pose: { lean: 0, shift: 0, squash: 0.1, ears: -16 }, ease: "linear" },
  { at: 0.5, pose: { lean: 0, shift: 0, squash: -0.05, ears: 10 }, ease: "snap" },
  { at: 0.82, pose: { lean: 0, shift: 0, squash: -0.03, ears: 8 }, ease: "linear" },
  { at: 1, pose: CREATURE_REST, ease: "inOut" },
];
export const THUNDER_SPARK = { from: 0.12, to: 0.5 } as const;
export const THUNDER_BOLTS = { from: 0.46, to: 0.86 } as const;

export const EMBER: readonly Keyframe<CreaturePose>[] = [
  { at: 0, pose: CREATURE_REST },
  // Breathe in: lean back, chest up.
  { at: 0.3, pose: { lean: -6, shift: -1.5, squash: -0.04, ears: 0 }, ease: "inOut" },
  { at: 0.4, pose: { lean: 5, shift: 2, squash: 0.03, ears: 0 }, ease: "snap" },
  { at: 0.8, pose: { lean: 4, shift: 2, squash: 0.02, ears: 0 }, ease: "linear" },
  { at: 1, pose: CREATURE_REST, ease: "inOut" },
];
export const EMBER_FLAME = { from: 0.38, to: 0.84 } as const;
