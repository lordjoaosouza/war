export type Ramp = (value: number) => number;

export function clamp(value: number, lowest: number, highest: number): number {
  if (value < lowest) return lowest;
  return value > highest ? highest : value;
}

export const lerp = (from: number, to: number, t: number): number => from + (to - from) * t;

function smoothstep(start: number, end: number, value: number): number {
  const t = clamp((value - start) / (end - start), 0, 1);
  return t * t * (3 - 2 * t);
}

export const rising =
  (start: number, end: number): Ramp =>
  (value) =>
    smoothstep(start, end, value);

export const falling =
  (start: number, end: number): Ramp =>
  (value) =>
    1 - smoothstep(start, end, value);
