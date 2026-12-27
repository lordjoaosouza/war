import type { Ramp } from '../../imaging/interpolation.ts';

export const bell =
  (sharpness: number): Ramp =>
  (distance) =>
    Math.exp(-distance * distance * sharpness);
