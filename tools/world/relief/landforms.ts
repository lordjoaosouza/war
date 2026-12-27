import { falling, type Ramp } from '../../imaging/interpolation.ts';
import { warp, type Coordinates } from '../fields/coordinates.ts';
import { bell } from '../fields/profiles.ts';
import { paintStrokes } from '../fields/stroke-field.ts';
import { strokesOf } from '../fields/strokes.ts';
import { ICE_CAPS } from '../geography/ice-caps.ts';
import { MOUNTAIN_RANGES_BY_REGION } from '../geography/mountain-ranges/mountain-ranges-by-region.ts';
import { PLATEAUS } from '../geography/plateaus.ts';
import { RIVERS } from '../geography/rivers.ts';

export interface Landforms {
  readonly ranges: Float32Array;
  readonly plateaus: Float32Array;
  readonly iceCaps: Float32Array;
  readonly valleys: Float32Array;
}

const MEANDERING = { amplitude: 1.5, wavelength: 7, seed: 11 };

const mountainProfile: Ramp = (distance) => Math.exp(-Math.pow(distance, 1.7) * 1.15);

const RANGE_STROKES = MOUNTAIN_RANGES_BY_REGION.flatMap((region) =>
  strokesOf(region, ({ height, width }) => ({ value: height, width })),
);
const PLATEAU_STROKES = strokesOf(PLATEAUS, ({ height, width }) => ({ value: height, width }));
const ICE_CAP_STROKES = strokesOf(ICE_CAPS, ({ cover, width }) => ({ value: cover, width }));
const VALLEY_STROKES = strokesOf(RIVERS, ({ valleyWidth }) => ({ value: 1, width: valleyWidth }));

export function mapLandforms(coordinates: Coordinates): Landforms {
  const meandering = warp(coordinates, MEANDERING);
  return {
    ranges: paintStrokes(RANGE_STROKES, meandering, { profile: mountainProfile }),
    plateaus: paintStrokes(PLATEAU_STROKES, meandering, { profile: falling(0.7, 1.75) }),
    iceCaps: paintStrokes(ICE_CAP_STROKES, meandering, { profile: falling(0.55, 1.1), reach: 1.2 }),
    valleys: paintStrokes(VALLEY_STROKES, coordinates, { profile: bell(1.6) }),
  };
}
