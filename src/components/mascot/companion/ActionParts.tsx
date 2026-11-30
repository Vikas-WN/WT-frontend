import type { ReactNode } from "react";

import { SKIN } from "./types";

export type Point = readonly [number, number];

/** Two decimals is far below a pixel at companion sizes, and keeps server and browser output identical. */
export const r2 = (n: number) => Math.round(n * 100) / 100;
const pt = ([x, y]: Point) => `${r2(x)} ${r2(y)}`;

const rad = (deg: number) => (deg * Math.PI) / 180;
export const dir = (deg: number): Point => [Math.cos(rad(deg)), Math.sin(rad(deg))];
export const along = ([x, y]: Point, deg: number, distance: number): Point => {
  const [dx, dy] = dir(deg);
  return [x + dx * distance, y + dy * distance];
};
export const lerpPoint = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export const SHOULDER_LEFT: Point = [30, 58];
export const SHOULDER_RIGHT: Point = [66, 58];
/** Where the idle drawing's hands hang (see Limbs.tsx), so an action can start and end exactly there. */
export const IDLE_HAND_LEFT: Point = [23, 73];
export const IDLE_HAND_RIGHT: Point = [73, 73];

/**
 * Lean, shift and crouch the whole figure about the point between the feet, plus an optional squash
 * (positive = squashed down, negative = stretched up). Applied as an SVG transform so it composes with nothing in CSS.
 */
export function bodyTransform({ lean = 0, shift = 0, crouch = 0, squash = 0 }: { lean?: number; shift?: number; crouch?: number; squash?: number }): string {
  const sx = 1 + squash * 0.6;
  const sy = 1 - squash;
  return `translate(${r2(shift)} ${r2(crouch)}) rotate(${r2(lean)} 48 89) translate(48 89) scale(${r2(sx * 1000) / 1000} ${r2(sy * 1000) / 1000}) translate(-48 -89)`;
}

/** An arm from the shoulder to wherever the hand needs to be, bending at a soft elbow so it never looks rigid. */
export function StretchArm({
  from,
  to,
  sleeve,
  width = 8,
  bend = 5,
  hand = SKIN.light,
  handLine = SKIN.line,
  cuff,
}: {
  from: Point;
  to: Point;
  sleeve: string;
  width?: number;
  /** Elbow offset to one side of the straight line; the sign picks the side. */
  bend?: number;
  hand?: string;
  handLine?: string;
  /** Optional wristband colour (Goku). */
  cuff?: string;
}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / length;
  const ny = (x2 - x1) / length;
  const cx = (x1 + x2) / 2 + nx * bend;
  const cy = (y1 + y2) / 2 + ny * bend;
  const wrist = lerpPoint([cx, cy], to, 0.72);
  return (
    <g>
      <path d={`M${pt(from)} Q${pt([cx, cy])} ${pt(to)}`} fill="none" stroke={sleeve} strokeWidth={width} strokeLinecap="round" />
      {cuff ? <path d={`M${pt(wrist)} L${pt(lerpPoint(wrist, to, 0.6))}`} stroke={cuff} strokeWidth={width * 0.55} strokeLinecap="round" /> : null}
      <circle cx={r2(x2)} cy={r2(y2)} r={4.4} fill={hand} stroke={handLine} strokeWidth={0.8} />
    </g>
  );
}

/** A cricket bat whose handle sits in the hand at `grip`, pointing `angle` degrees. Drawn along +x, then rotated. */
export function Bat({ grip, angle }: { grip: Point; angle: number }) {
  return (
    <g transform={`translate(${pt(grip)}) rotate(${r2(angle)})`}>
      {/* Handle with grip tape. */}
      <path d="M-9 0 H5" stroke="#3f2a20" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M-7 0 H-5 M-3 0 H-1 M1 0 H3" stroke="#d64532" strokeWidth="3.4" />
      {/* Blade: a little wider towards the toe, rounded at the end. */}
      <path d="M4 -3 L25 -3.8 Q28 -3.8 28 0 Q28 3.8 25 3.8 L4 3Z" fill="#e3bb80" stroke="#a87a45" strokeWidth=".8" strokeLinejoin="round" />
      <path d="M6 -1.4 L25 -2" stroke="#f6dcae" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M9 -3.3 V3.3" stroke="#2a4fa8" strokeWidth="2" />
    </g>
  );
}

export function Ball({ at, opacity = 1, r = 3 }: { at: Point; opacity?: number; r?: number }) {
  if (opacity <= 0) return null;
  return (
    <g opacity={r2(opacity)} transform={`translate(${pt(at)})`}>
      <circle cx={0} cy={0} r={r2(r)} fill="#d83c3c" stroke="#8f2020" strokeWidth=".7" />
      <path d={`M${r2(-r * 0.75)} ${r2(-r * 0.5)} Q0 0 ${r2(-r * 0.75)} ${r2(r * 0.55)}`} fill="none" stroke="#fff4e0" strokeWidth=".6" />
    </g>
  );
}

/** A motion streak through recent positions (oldest first): thin and faint at the tail, solid at the head. */
export function Trail({ points, color, width = 5 }: { points: readonly Point[]; color: string; width?: number }) {
  if (points.length < 2) return null;
  const segments: ReactNode[] = [];
  for (let i = 1; i < points.length; i += 1) {
    const k = i / (points.length - 1);
    segments.push(
      <path
        key={i}
        d={`M${pt(points[i - 1])} L${pt(points[i])}`}
        stroke={color}
        strokeWidth={r2(width * (0.3 + 0.7 * k))}
        strokeLinecap="round"
        opacity={r2(0.12 + 0.4 * k)}
      />
    );
  }
  return <g>{segments}</g>;
}
