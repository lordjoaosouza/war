import type { Degrees, LonLat } from '../geography/units.ts';
import { magnifyIslands } from './magnifiers.ts';
import { SmoothAxis } from './smooth-axis.ts';

const LONGITUDE_AXIS = new SmoothAxis({
  stretches: [
    { from: -170, scale: 0.82 },
    { from: -128, scale: 1 },
    { from: -58, scale: 0.86 },
    { from: -37, scale: 0.5 },
    { from: -26, scale: 1.05 },
    { from: -13, scale: 1.72 },
    { from: 30, scale: 1.32 },
    { from: 48, scale: 1 },
    { from: 146, scale: 0.72 },
  ],
  end: 190,
  blendWidth: 2.2,
});

const LATITUDE_AXIS = new SmoothAxis({
  stretches: [
    { from: -56, scale: 0.82 },
    { from: -36, scale: 1 },
    { from: 30, scale: 1.28 },
    { from: 38, scale: 1.62 },
    { from: 60, scale: 1.12 },
    { from: 69, scale: 0.6 },
  ],
  end: 85.2,
  blendWidth: 1.6,
});

const VERTICAL_STRETCH = 1.13;
const CENTRAL_MERIDIAN: Degrees = 12;
const POLAR_NARROWING = 0.3;
const NARROWEST_LATITUDE: Degrees = 80;
const NARROWING_EXPONENT = 2.4;
const OFF_THE_MAP: LonLat = [NaN, NaN];

export const BOARD_WIDTH = 1000;

const HORIZONTAL_SCALE = BOARD_WIDTH / LONGITUDE_AXIS.length;
const VERTICAL_SCALE = HORIZONTAL_SCALE * VERTICAL_STRETCH;
const CENTER_X = LONGITUDE_AXIS.positionOf(CENTRAL_MERIDIAN) * HORIZONTAL_SCALE;

export const BOARD_HEIGHT = Math.round(LATITUDE_AXIS.length * VERTICAL_SCALE);

export const WORLD_FRAME = { x: -100, y: (BOARD_HEIGHT - 600) / 2, width: 1200, height: 600 } as const;

const latitudeAt = (y: number): Degrees => LATITUDE_AXIS.degreesAt((BOARD_HEIGHT - y) / VERTICAL_SCALE);

const narrowingAt = (latitude: Degrees): number =>
  1 - POLAR_NARROWING * Math.pow(Math.min(1, Math.abs(latitude) / NARROWEST_LATITUDE), NARROWING_EXPONENT);

const straightenedX = (x: number, latitude: Degrees): number => CENTER_X + (x - CENTER_X) / narrowingAt(latitude);

const lonLatFrom = (straightX: number, latitude: Degrees): LonLat =>
  magnifyIslands([LONGITUDE_AXIS.degreesAt(straightX / HORIZONTAL_SCALE), latitude]);

export function toLonLat(x: number, y: number): LonLat {
  const latitude = latitudeAt(y);
  return lonLatFrom(straightenedX(x, latitude), latitude);
}

export function toLonLatWithinMap(x: number, y: number): LonLat {
  const latitude = latitudeAt(y);
  const straightX = straightenedX(x, latitude);
  if (straightX < 0 || straightX > BOARD_WIDTH) return OFF_THE_MAP;
  return lonLatFrom(straightX, latitude);
}
