import { COLOR_CHANNELS, mixColors } from '../../../imaging/color.ts';
import { distanceField } from '../../../imaging/distance-field.ts';
import type { GridSize } from '../../../imaging/grid.ts';
import { lerp, rising } from '../../../imaging/interpolation.ts';
import { resize } from '../../../imaging/resize.ts';
import { FULL_WIDTH } from '../../full-width.ts';
import type { Degrees } from '../../geography/units.ts';
import { shrinkLand } from '../../land-mask.ts';
import { longitudeScale } from '../../projection/longitude-scale.ts';
import type { Relief } from '../../relief/sculpt-relief.ts';
import type { Canvas } from '../canvas.ts';
import { grainAt } from '../grain.ts';
import { COLD_SEA_BY_DEPTH, OPEN_OCEAN, WARM_SEA_BY_DEPTH } from '../palette.ts';
import { sculptSeaFloor } from './sea-floor.ts';
import { lightSeaFloor, seaLightAt } from './sea-light.ts';

const LARGEST_FLOOR_WIDTH = 2048;
const PLAIN_LIGHT = 1;

const coldness = rising(28, 56);
const sideFade = rising(0.005, 0.085);
const topAndBottomFade = rising(0.01, 0.115);

function distanceFromOpenOcean({ width, height }: GridSize, cell: number): number {
  const x = cell % width;
  const y = Math.floor(cell / width);
  const fromSide = Math.min(x, width - 1 - x) / width;
  const fromTopOrBottom = Math.min(y, height - 1 - y) / height;
  return sideFade(fromSide) * topAndBottomFade(fromTopOrBottom);
}

function mixSeaColor(color: Float32Array, coldColor: Float32Array, latitude: Degrees, grain: number): void {
  const share = coldness(Math.abs(latitude));
  for (let channel = 0; channel < COLOR_CHANNELS; channel++) {
    color[channel] = lerp(color[channel], coldColor[channel], share) * (1 + grain * 0.012);
  }
}

export function paintSea(canvas: Canvas, { land, coordinates }: Relief): void {
  const depths = resize(sculptSeaFloor(shrinkLand(land, Math.min(LARGEST_FLOOR_WIDTH, land.width), 'sea')), land);
  const toCoast = distanceField(land, (cell) => land.cells[cell] === 1).distances;
  const seaLight = lightSeaFloor(depths, land);
  const scale = land.width / FULL_WIDTH;
  const color = new Float32Array(COLOR_CHANNELS);
  const coldColor = new Float32Array(COLOR_CHANNELS);
  land.cells.forEach((isLand, cell) => {
    if (isLand) return;
    const latitude = coordinates.latitudes[cell];
    const eastward = coordinates.longitudes[cell] * longitudeScale(latitude);
    const depth = Math.min(depths.values[cell], 6 + (toCoast[cell] * 34) / scale);
    WARM_SEA_BY_DEPTH(depth, color);
    COLD_SEA_BY_DEPTH(depth, coldColor);
    mixSeaColor(color, coldColor, latitude, grainAt(eastward, latitude));
    const presence = distanceFromOpenOcean(land, cell);
    mixColors(color, OPEN_OCEAN, color, presence);
    canvas.paint(cell, color, lerp(PLAIN_LIGHT, seaLightAt(seaLight, cell, depth), presence));
  });
}
