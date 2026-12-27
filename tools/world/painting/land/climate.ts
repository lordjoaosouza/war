import type { GridSize } from '../../../imaging/grid.ts';
import { falling } from '../../../imaging/interpolation.ts';
import { resize } from '../../../imaging/resize.ts';
import { warp, worldCoordinates } from '../../fields/coordinates.ts';
import { bell } from '../../fields/profiles.ts';
import { accumulated, paintStrokes } from '../../fields/stroke-field.ts';
import { strokesOf } from '../../fields/strokes.ts';
import { ICE_CAPS } from '../../geography/ice-caps.ts';
import { MOISTURE_ZONES } from '../../geography/moisture-zones.ts';
import { RED_SOILS } from '../../geography/red-soils.ts';
import { TEMPERATURE_ANOMALIES } from '../../geography/temperature-anomalies.ts';

export interface Climate {
  readonly moisture: Float32Array;
  readonly redness: Float32Array;
  readonly warming: Float32Array;
  readonly ice: Float32Array;
}

const LARGEST_WIDTH = 1024;
const MEANDERING = { amplitude: 2.6, wavelength: 8, seed: 81 };
const SOFT_BRUSH = { profile: bell(1.1), reach: 1.9 };
const ICE_BRUSH = { profile: falling(0.7, 1.15), reach: 1.2 };

const MOISTURE_STROKES = strokesOf(MOISTURE_ZONES, ({ moisture, width }) => ({ value: moisture, width }));
const RED_SOIL_STROKES = strokesOf(RED_SOILS, ({ redness, width }) => ({ value: redness, width }));
const WARMING_STROKES = strokesOf(TEMPERATURE_ANOMALIES, ({ warming, width }) => ({ value: warming, width }));
const ICE_STROKES = strokesOf(ICE_CAPS, ({ cover, width }) => ({ value: cover, width }));

export function mapClimate(size: GridSize): Climate {
  const width = Math.min(LARGEST_WIDTH, size.width);
  const fieldSize = { width, height: width / 2 };
  const coordinates = worldCoordinates(fieldSize);
  const meandering = warp(coordinates, MEANDERING);
  const enlarge = (values: Float32Array): Float32Array => resize({ ...fieldSize, values }, size).values;
  return {
    moisture: enlarge(paintStrokes(MOISTURE_STROKES, meandering, { ...SOFT_BRUSH, combine: accumulated })),
    redness: enlarge(paintStrokes(RED_SOIL_STROKES, meandering, SOFT_BRUSH)),
    warming: enlarge(paintStrokes(WARMING_STROKES, coordinates, { ...SOFT_BRUSH, combine: accumulated })),
    ice: enlarge(paintStrokes(ICE_STROKES, meandering, ICE_BRUSH)),
  };
}
