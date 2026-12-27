import type { Ramp } from '../../imaging/interpolation.ts';
import type { Degrees } from '../geography/units.ts';
import { longitudeScale } from '../projection/longitude-scale.ts';
import type { Coordinates } from './coordinates.ts';
import { distanceToSegments, segmentsOf, type Segment } from './path-distance.ts';
import type { Stroke } from './strokes.ts';

export interface Brush {
  readonly profile: Ramp;
  readonly reach?: number;
  readonly combine?: (total: number, contribution: number) => number;
}

interface PreparedStroke extends Stroke {
  readonly segments: readonly Segment[];
  readonly west: Degrees;
  readonly east: Degrees;
  readonly south: Degrees;
  readonly north: Degrees;
}

const DEFAULT_REACH = 2.6;
const HIGHEST_LATITUDE: Degrees = 86;
const SMALLEST_LONGITUDE_SCALE = 0.12;

const strongest = (total: number, contribution: number): number => Math.max(total, contribution);

export const accumulated = (total: number, contribution: number): number => total + contribution;

function prepare(stroke: Stroke, reach: number): PreparedStroke {
  const margin = stroke.width * reach;
  const longitudes = stroke.path.map(([longitude]) => longitude);
  const latitudes = stroke.path.map(([, latitude]) => latitude);
  const polewardLatitude = Math.min(HIGHEST_LATITUDE, Math.max(...latitudes.map(Math.abs)) + margin);
  const longitudeMargin = margin / Math.max(SMALLEST_LONGITUDE_SCALE, longitudeScale(polewardLatitude));
  return {
    ...stroke,
    segments: segmentsOf(stroke.path),
    west: Math.min(...longitudes) - longitudeMargin,
    east: Math.max(...longitudes) + longitudeMargin,
    south: Math.min(...latitudes) - margin,
    north: Math.max(...latitudes) + margin,
  };
}

const isOutside = ({ west, east, south, north }: PreparedStroke, longitude: Degrees, latitude: Degrees): boolean =>
  longitude < west || longitude > east || latitude < south || latitude > north;

export function paintStrokes(
  strokes: readonly Stroke[],
  { longitudes, latitudes }: Coordinates,
  { profile, reach = DEFAULT_REACH, combine = strongest }: Brush,
): Float32Array {
  const prepared = strokes.map((stroke) => prepare(stroke, reach));
  const field = new Float32Array(longitudes.length);
  for (let cell = 0; cell < field.length; cell++) {
    const longitude = longitudes[cell];
    const latitude = latitudes[cell];
    const scale = longitudeScale(latitude);
    let total = 0;
    for (const stroke of prepared) {
      if (isOutside(stroke, longitude, latitude)) continue;
      const distance = distanceToSegments(stroke.segments, longitude, latitude, scale) / stroke.width;
      if (distance <= reach) total = combine(total, profile(distance) * stroke.value);
    }
    field[cell] = total;
  }
  return field;
}
