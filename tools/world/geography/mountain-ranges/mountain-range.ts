import type { Degrees, Meters, Path } from '../units.ts';

export interface MountainRange {
  readonly height: Meters;
  readonly width: Degrees;
  readonly path: Path;
}
