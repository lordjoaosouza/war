import { falling, type Ramp } from '../../../imaging/interpolation.ts';
import { warp, type Coordinates } from '../../fields/coordinates.ts';
import { bell } from '../../fields/profiles.ts';
import { paintStrokes } from '../../fields/stroke-field.ts';
import { strokesOf } from '../../fields/strokes.ts';
import { CONTINENTAL_SHELVES } from '../../geography/continental-shelves.ts';
import { OCEAN_TRENCHES } from '../../geography/ocean-trenches.ts';
import { RIFTED_RIDGES, UNRIFTED_RIDGES } from '../../geography/undersea-ridges.ts';
import type { Meters } from '../../geography/units.ts';

export interface OceanFeatures {
  readonly shelves: Float32Array;
  readonly shelfElevations: Float32Array;
  readonly ridges: Float32Array;
  readonly rifts: Float32Array;
  readonly trenches: Float32Array;
}

export const DEEPEST_SHELF: Meters = 1200;

const COASTAL_MEANDERING = { amplitude: 1.1, wavelength: 5, seed: 91 };
const OCEANIC_MEANDERING = { amplitude: 1.8, wavelength: 9, seed: 97 };

const ridgeProfile: Ramp = (distance) => 1 / (1 + distance * distance * 1.4) - 0.12;

const SHELF_STROKES = strokesOf(CONTINENTAL_SHELVES, ({ width }) => ({ value: 1, width }));
const SHELF_ELEVATION_STROKES = strokesOf(CONTINENTAL_SHELVES, ({ depth, width }) => ({
  value: DEEPEST_SHELF - depth,
  width,
}));
const RIDGE_STROKES = [RIFTED_RIDGES, UNRIFTED_RIDGES].flatMap((ridges) =>
  strokesOf(ridges, ({ rise, width }) => ({ value: rise, width })),
);
const RIFT_STROKES = strokesOf(RIFTED_RIDGES, ({ width }) => ({ value: 1, width }));
const TRENCH_STROKES = strokesOf(OCEAN_TRENCHES, ({ drop, width }) => ({ value: drop, width }));

export function mapOceanFeatures(coordinates: Coordinates): OceanFeatures {
  const coastal = warp(coordinates, COASTAL_MEANDERING);
  const oceanic = warp(coordinates, OCEANIC_MEANDERING);
  return {
    shelves: paintStrokes(SHELF_STROKES, coastal, { profile: falling(0.75, 1.7) }),
    shelfElevations: paintStrokes(SHELF_ELEVATION_STROKES, coastal, { profile: falling(1.2, 2.2) }),
    ridges: paintStrokes(RIDGE_STROKES, oceanic, { profile: ridgeProfile }),
    rifts: paintStrokes(RIFT_STROKES, oceanic, { profile: bell(260) }),
    trenches: paintStrokes(TRENCH_STROKES, coastal, { profile: bell(1.3) }),
  };
}
