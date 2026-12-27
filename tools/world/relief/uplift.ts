import { distanceField } from '../../imaging/distance-field.ts';
import { createGrid, type Grid } from '../../imaging/grid.ts';
import { clamp, falling, lerp, rising } from '../../imaging/interpolation.ts';
import { fractalNoise } from '../../imaging/noise/fractal-noise.ts';
import { worldCoordinates } from '../fields/coordinates.ts';
import type { Degrees, Meters } from '../geography/units.ts';
import { shrinkLand, type LandMask } from '../land-mask.ts';
import { mapLandforms } from './landforms.ts';

export interface Uplift {
  readonly rise: Grid;
  readonly flatness: Grid;
  readonly erodibility: Grid;
}

const LARGEST_WIDTH = 1024;
const HIGHEST_ALTITUDE: Meters = 9000;
const EVEREST_ALTITUDE: Meters = 8600;
const ALTITUDE_EXPONENT = 0.66;

const plateauFlattening = rising(0.16, 0.36);
const freedomFromRanges = falling(0.86, 1.22);
const iceCapFlattening = rising(0.4, 0.8);
const plateauHardening = rising(0.2, 0.6);
const inlandRise = rising(0, 40);

const undulation = (longitude: Degrees, latitude: Degrees): number =>
  fractalNoise(longitude / 3.4, latitude / 3.4, 21, 4);

const massifsAndPasses = (longitude: Degrees, latitude: Degrees): number =>
  fractalNoise(longitude / 1.15, latitude / 1.05, 27, 4);

const hills = (longitude: Degrees, latitude: Degrees): number =>
  Math.max(0, fractalNoise(longitude / 6, latitude / 6, 23, 4) + 0.15);

const toDrawnHeight = (altitude: Meters): number =>
  Math.pow(clamp(altitude, 0, HIGHEST_ALTITUDE) / EVEREST_ALTITUDE, ALTITUDE_EXPONENT);

const smoothMaximum = (range: number, plateau: number, plain: number): number =>
  Math.pow(range ** 3 + plateau ** 3 + plain ** 3, 1 / 3);

const flatnessOf = (range: number, plateau: number, iceCap: number): number =>
  Math.max(
    0.88 * plateauFlattening(plateau) * freedomFromRanges(range / (plateau + 1e-3)),
    0.93 * iceCapFlattening(iceCap),
  );

const erodibilityOf = (plateau: number, valley: number): number =>
  9 * (1 + 1.6 * valley) * lerp(1, 0.7, plateauHardening(plateau));

export function raiseGround(land: LandMask): Uplift {
  const baseLand = shrinkLand(land, Math.min(LARGEST_WIDTH, land.width), 'land');
  const coordinates = worldCoordinates(baseLand);
  const { ranges, plateaus, iceCaps, valleys } = mapLandforms(coordinates);
  const toSea = distanceField(baseLand, (cell) => !baseLand.cells[cell]).distances;
  const uplift = { rise: createGrid(baseLand), flatness: createGrid(baseLand), erodibility: createGrid(baseLand) };
  for (let cell = 0; cell < toSea.length; cell++) {
    const longitude = coordinates.longitudes[cell];
    const latitude = coordinates.latitudes[cell];
    const swell = undulation(longitude, latitude);
    const crest = 0.92 + 0.5 * swell + 0.8 * massifsAndPasses(longitude, latitude);
    const range = toDrawnHeight(Math.max(0, ranges[cell] * crest));
    const plateau = toDrawnHeight(plateaus[cell] * (0.95 + 0.25 * swell));
    const plain = 0.026 + 0.04 * inlandRise(toSea[cell]) + 0.075 * hills(longitude, latitude);
    uplift.rise.values[cell] = smoothMaximum(range, plateau, plain) * (1 - 0.82 * valleys[cell]);
    uplift.flatness.values[cell] = flatnessOf(range, plateau, iceCaps[cell]);
    uplift.erodibility.values[cell] = erodibilityOf(plateau, valleys[cell]);
  }
  return uplift;
}
