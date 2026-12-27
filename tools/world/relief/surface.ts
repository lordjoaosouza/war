import { blur } from '../../imaging/blur.ts';
import type { Grid } from '../../imaging/grid.ts';
import { falling, lerp, rising } from '../../imaging/interpolation.ts';
import { fractalNoise, ridgedNoise } from '../../imaging/noise/fractal-noise.ts';
import { resize } from '../../imaging/resize.ts';
import { warp, type Coordinates } from '../fields/coordinates.ts';
import { paintStrokes } from '../fields/stroke-field.ts';
import { strokesOf } from '../fields/strokes.ts';
import { LAKES } from '../geography/lakes.ts';
import type { Degrees } from '../geography/units.ts';
import type { LandMask } from '../land-mask.ts';
import type { Uplift } from './uplift.ts';

export interface Surface {
  readonly heights: Grid;
  readonly surroundings: Grid;
  readonly lakes: Float32Array;
}

const SHORE_MEANDERING = { amplitude: 0.34, wavelength: 1.3, seed: 71 };
const LAKE_STROKES = strokesOf(LAKES, ({ radius }) => ({ value: 1, width: radius }));
const RIDGE_AVERAGE = 0.42;
const LOWEST_LAND = 0.004;
const LAKE_DEPTH = 0.9;

const valleyDepth = rising(0.07, 0.24);
const ruggedness = rising(0.12, 0.6);

const cliffs = (longitude: Degrees, latitude: Degrees): number =>
  (ridgedNoise(longitude * 0.62, latitude * 0.74, 41, 6) - RIDGE_AVERAGE) * 0.24;

const crags = (longitude: Degrees, latitude: Degrees): number =>
  (ridgedNoise(longitude * 2.6, latitude * 2.9, 45, 4) - RIDGE_AVERAGE) * 0.055;

const rubble = (longitude: Degrees, latitude: Degrees): number =>
  fractalNoise(longitude * 2.2, latitude * 2.2, 43, 5) * 0.012;

function weatheredHeight(smoothHeight: number, roughness: number, longitude: Degrees, latitude: Degrees): number {
  let height = smoothHeight;
  height += cliffs(longitude, latitude) * roughness * (0.35 + height);
  height += crags(longitude, latitude) * roughness * (0.3 + height);
  height += rubble(longitude, latitude) * (0.4 + roughness);
  return height;
}

export function finishSurface(eroded: Grid, uplift: Uplift, land: LandMask, coordinates: Coordinates): Surface {
  const { longitudes, latitudes } = coordinates;
  const rise = resize(uplift.rise, land).values;
  const flatness = resize(uplift.flatness, land).values;
  const surroundings = blur(eroded, land.width / 200);
  const softened = blur(eroded, land.width / 620);
  const lakes = paintStrokes(LAKE_STROKES, warp(coordinates, SHORE_MEANDERING), {
    profile: falling(0.8, 1.05),
    reach: 1.1,
  });
  const heights = eroded.values.map((height, cell) => {
    if (!land.cells[cell]) return 0;
    const withShallowValleys = lerp(softened.values[cell], height, 0.16 + 0.84 * valleyDepth(rise[cell]));
    const withFlatTops = lerp(withShallowValleys, surroundings.values[cell], flatness[cell]);
    const roughness = ruggedness(rise[cell]) * (1 - flatness[cell] * 0.8);
    const weathered = weatheredHeight(withFlatTops, roughness, longitudes[cell], latitudes[cell]);
    return Math.max(LOWEST_LAND, weathered * (1 - lakes[cell] * LAKE_DEPTH));
  });
  const lakesOnLand = lakes.map((lake, cell) => (land.cells[cell] ? lake : 0));
  return { heights: { ...eroded, values: heights }, surroundings, lakes: lakesOnLand };
}
