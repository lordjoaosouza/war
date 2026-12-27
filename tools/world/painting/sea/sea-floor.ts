import { distanceField } from '../../../imaging/distance-field.ts';
import { createGrid, type Grid } from '../../../imaging/grid.ts';
import { clamp, lerp, rising } from '../../../imaging/interpolation.ts';
import { fractalNoise } from '../../../imaging/noise/fractal-noise.ts';
import { gradientNoise } from '../../../imaging/noise/gradient-noise.ts';
import { worldCoordinates } from '../../fields/coordinates.ts';
import type { Degrees, Meters } from '../../geography/units.ts';
import type { LandMask } from '../../land-mask.ts';
import { cellSizeOf } from '../../projection/board-scale.ts';
import { longitudeScale } from '../../projection/longitude-scale.ts';
import { DEEPEST_SHELF, mapOceanFeatures, type OceanFeatures } from './ocean-features.ts';

const SHALLOWEST: Meters = 3;
const DEEPEST: Meters = 10500;
const RIFT_DEPTH: Meters = 500;

const shelfBreak = rising(0, 2.6);
const continentalSlope = rising(1.8, 13);
const continentalRise = rising(10, 60);
const abyssalPlain = rising(4, 20);
const ridgeClearance = rising(2, 14);
const trenchClearance = rising(1, 6);
const seamountClearance = rising(8, 26);

const depthFromCoast = (offshore: number): Meters =>
  160 * shelfBreak(offshore) + 3500 * continentalSlope(offshore) + 1300 * continentalRise(offshore);

const unevenCoast = (longitude: Degrees, latitude: Degrees): number =>
  1 + 0.55 * fractalNoise(longitude * 0.35, latitude * 0.35, 63, 4);

const abyssalHills = (eastward: Degrees, latitude: Degrees): Meters =>
  fractalNoise(eastward * 0.16, latitude * 0.16, 61, 5) * 520;

const unevenRidge = (longitude: Degrees, latitude: Degrees): number =>
  0.82 + 0.5 * fractalNoise(longitude * 0.9, latitude * 0.9, 65, 4);

const unevenShelf = (longitude: Degrees, latitude: Degrees): number =>
  0.8 + 0.5 * fractalNoise(longitude * 0.5, latitude * 0.5, 69, 3);

const seamounts = (eastward: Degrees, latitude: Degrees): Meters =>
  Math.pow(Math.max(0, gradientNoise(eastward * 0.62, latitude * 0.62, 67) - 0.42), 1.5) * 7200;

function depthAt(
  { ridges, rifts, trenches, shelves, shelfElevations }: OceanFeatures,
  cell: number,
  toCoast: number,
  longitude: Degrees,
  latitude: Degrees,
): Meters {
  const eastward = longitude * longitudeScale(latitude);
  const offshore = toCoast * unevenCoast(longitude, latitude);
  let depth = depthFromCoast(offshore);
  depth += abyssalHills(eastward, latitude) * abyssalPlain(offshore);
  depth -= ridges[cell] * ridgeClearance(offshore) * unevenRidge(longitude, latitude);
  depth += rifts[cell] * RIFT_DEPTH;
  depth += trenches[cell] * trenchClearance(offshore);
  depth -= seamounts(eastward, latitude) * seamountClearance(offshore);
  if (shelves[cell] === 0) return depth;
  const shelfDepth = (DEEPEST_SHELF - shelfElevations[cell]) * unevenShelf(longitude, latitude);
  return lerp(depth, Math.min(depth, shelfDepth), shelves[cell]);
}

export function sculptSeaFloor(land: LandMask): Grid {
  const coordinates = worldCoordinates(land);
  const { longitudes, latitudes } = coordinates;
  const features = mapOceanFeatures(coordinates);
  const toCoast = distanceField(land, (cell) => land.cells[cell] === 1).distances;
  const cellSize = cellSizeOf(land);
  const depths = createGrid(land);
  land.cells.forEach((isLand, cell) => {
    if (isLand) return;
    const depth = depthAt(features, cell, toCoast[cell] * cellSize, longitudes[cell], latitudes[cell]);
    depths.values[cell] = clamp(depth, SHALLOWEST, DEEPEST);
  });
  return depths;
}
