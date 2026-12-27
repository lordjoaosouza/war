import { falling } from '../../../imaging/interpolation.ts';
import { warp, type Coordinates } from '../../fields/coordinates.ts';
import { bell } from '../../fields/profiles.ts';
import { paintStrokes } from '../../fields/stroke-field.ts';
import { strokesOf } from '../../fields/strokes.ts';
import { RIVERS } from '../../geography/rivers.ts';

export interface RiverCover {
  readonly floodplains: Float32Array;
  readonly water: Float32Array;
}

const MEANDERING = { amplitude: 0.95, wavelength: 2.4, seed: 73 };
const FLOODPLAIN_BRUSH = { profile: bell(9), reach: 0.8 };
const WATER_BRUSH = { profile: falling(0.3, 1.4), reach: 1.4 };

const FLOODPLAIN_STROKES = strokesOf(RIVERS, ({ valleyWidth }) => ({ value: 1, width: valleyWidth }));
const WATER_STROKES = strokesOf(RIVERS, ({ waterWidth }) => ({ value: 1, width: waterWidth }));

export function mapRiverCover(coordinates: Coordinates): RiverCover {
  const meandering = warp(coordinates, MEANDERING);
  return {
    floodplains: paintStrokes(FLOODPLAIN_STROKES, meandering, FLOODPLAIN_BRUSH),
    water: paintStrokes(WATER_STROKES, meandering, WATER_BRUSH),
  };
}
