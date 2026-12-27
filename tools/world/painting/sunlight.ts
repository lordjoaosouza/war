import { toRadians } from '../../imaging/angles.ts';
import type { Grid } from '../../imaging/grid.ts';
import { cellSizeOf } from '../projection/board-scale.ts';

const SUN_ELEVATION = toRadians(42);
const SUN_FROM_ABOVE = Math.sin(SUN_ELEVATION);
const SUN_FROM_NORTH_AND_WEST = Math.cos(SUN_ELEVATION) * Math.SQRT1_2;
const SHADOW_DROP_PER_UNIT = 0.052;

export function sunlitSlopes(ground: Grid, exaggeration: number): Float32Array {
  const { width, height, values } = ground;
  const steepening = exaggeration / cellSizeOf(ground) / 2;
  const sunlight = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    const rowAbove = Math.max(0, y - 1) * width;
    const rowBelow = Math.min(height - 1, y + 1) * width;
    for (let x = 0; x < width; x++) {
      const slopeEast = (values[row + Math.min(width - 1, x + 1)] - values[row + Math.max(0, x - 1)]) * steepening;
      const slopeSouth = (values[rowBelow + x] - values[rowAbove + x]) * steepening;
      const towardSun = slopeEast * SUN_FROM_NORTH_AND_WEST + slopeSouth * SUN_FROM_NORTH_AND_WEST + SUN_FROM_ABOVE;
      const surfaceLength = Math.sqrt(slopeEast * slopeEast + slopeSouth * slopeSouth + 1);
      sunlight[row + x] = Math.max(0, towardSun / surfaceLength) / SUN_FROM_ABOVE - 1;
    }
  }
  return sunlight;
}

export function shadowHeights(ground: Grid): Float32Array {
  const { width, height, values } = ground;
  const drop = SHADOW_DROP_PER_UNIT * cellSizeOf(ground);
  const shadows = new Float32Array(width * height);
  for (let y = 1; y < height; y++) {
    for (let x = 1; x < width; x++) {
      const cell = y * width + x;
      const northwest = cell - width - 1;
      shadows[cell] = Math.max(values[northwest], shadows[northwest]) - drop;
    }
  }
  return shadows;
}
