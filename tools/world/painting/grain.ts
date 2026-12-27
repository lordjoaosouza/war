import { gradientNoise } from '../../imaging/noise/gradient-noise.ts';
import type { Degrees } from '../geography/units.ts';

export const grainAt = (eastward: Degrees, latitude: Degrees): number =>
  gradientNoise(eastward * 9, latitude * 9, 83) * 0.6 + gradientNoise(eastward * 21, latitude * 21, 85) * 0.4;
