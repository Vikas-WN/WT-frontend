/**
 * A smooth SVG path through points with rising x, that never overshoots them (Fritsch–Carlson monotone cubic): a curve
 * over shares of people must not dip below zero or rise above a bar just to look round. Pure and import-free
 * (unit-tested in scripts/tests/pulseSmoothPath.test.mjs).
 */
export interface Point {
  x: number;
  y: number;
}

/** The slope of the curve at each point: zero at peaks, troughs and flats, otherwise limited so nothing overshoots. */
export function monotoneSlopes(points: readonly Point[]): number[] {
  const n = points.length;
  if (n < 2) return points.map(() => 0);
  const secant = points.slice(1).map((p, i) => (p.y - points[i].y) / (p.x - points[i].x));
  const slopes = points.map((_, i) => {
    if (i === 0) return secant[0];
    if (i === n - 1) return secant[n - 2];
    return secant[i - 1] * secant[i] <= 0 ? 0 : (secant[i - 1] + secant[i]) / 2;
  });
  secant.forEach((d, i) => {
    if (d === 0) {
      slopes[i] = 0;
      slopes[i + 1] = 0;
      return;
    }
    const a = slopes[i] / d;
    const b = slopes[i + 1] / d;
    const size = Math.hypot(a, b);
    if (size > 3) {
      slopes[i] = (3 / size) * a * d;
      slopes[i + 1] = (3 / size) * b * d;
    }
  });
  return slopes;
}

export function smoothPath(points: readonly Point[]): string {
  if (points.length === 0) return "";
  const slopes = monotoneSlopes(points);
  const f = (v: number) => v.toFixed(1);
  return points.slice(1).reduce((path, p, i) => {
    const from = points[i];
    const third = (p.x - from.x) / 3;
    return `${path}C${f(from.x + third)},${f(from.y + slopes[i] * third)} ${f(p.x - third)},${f(p.y - slopes[i + 1] * third)} ${f(p.x)},${f(p.y)}`;
  }, `M${f(points[0].x)},${f(points[0].y)}`);
}
