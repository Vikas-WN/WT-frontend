/** Steps and labels for the axes of a chart, without React. */

/** Up to five even steps from 0 that hold `most`: 0, 5, 10, 15 for 13. Always whole numbers. */
export function axisSteps(most: number): number[] {
  const rough = Math.max(most, 1) / 4;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 5, 10].map((one) => one * size).find((one) => one >= rough) ?? 1);
  const count = Math.ceil(Math.max(most, 1) / step);
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

/** Every how many-th label fits when each needs `room` and all share `width`. */
export const labelEvery = (count: number, width: number, room: number) => Math.max(1, Math.ceil((count * room) / Math.max(width, 1)));

/** A number as people write it: 3, 3.5. */
export const chartNumber = (value: number) => String(Math.round(value * 10) / 10);
