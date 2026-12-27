import type { Grid } from '../../imaging/grid.ts';
import type { Point } from '../../imaging/ring.ts';
import type { Report } from '../../output/report.ts';
import { worldCoordinates, type Coordinates } from '../fields/coordinates.ts';
import type { LandMask } from '../land-mask.ts';
import { flattenClearings } from './clearings.ts';
import { erode } from './erosion.ts';
import { finishSurface } from './surface.ts';
import { raiseGround } from './uplift.ts';

export interface Relief {
  readonly land: LandMask;
  readonly coordinates: Coordinates;
  readonly heights: Grid;
  readonly lakes: Float32Array;
}

export function sculptRelief(land: LandMask, clearings: readonly Point[], report: Report): Relief {
  const uplift = raiseGround(land);
  report('uplift');
  const eroded = erode(land, uplift, report);
  const coordinates = worldCoordinates(land);
  const { heights, surroundings, lakes } = finishSurface(eroded, uplift, land, coordinates);
  flattenClearings(clearings, heights, surroundings, land);
  report('surface');
  return { land, coordinates, heights, lakes };
}
