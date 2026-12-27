import { lerp } from './interpolation.ts';

export type Color = readonly [red: number, green: number, blue: number];

export const COLOR_CHANNELS = 3;

export function parseColor(hexadecimal: string): Color {
  const channelAt = (start: number): number => parseInt(hexadecimal.slice(start, start + 2), 16);
  return [channelAt(1), channelAt(3), channelAt(5)];
}

export function mixColors(
  target: Float32Array | Float64Array,
  from: ArrayLike<number>,
  to: ArrayLike<number>,
  t: number,
): void {
  for (let channel = 0; channel < COLOR_CHANNELS; channel++) target[channel] = lerp(from[channel], to[channel], t);
}
