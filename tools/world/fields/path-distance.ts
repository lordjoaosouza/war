import { clamp } from '../../imaging/interpolation.ts';
import type { Degrees, LonLat, Path } from '../geography/units.ts';

export type Segment = readonly [start: LonLat, end: LonLat];

export const segmentsOf = (path: Path): Segment[] =>
  path.length === 1 ? [[path[0], path[0]]] : path.slice(1).map((end, i) => [path[i], end]);

function squaredDistance(longitude: Degrees, latitude: Degrees, scale: number, [start, end]: Segment): number {
  const startX = (start[0] - longitude) * scale;
  const startY = start[1] - latitude;
  const lengthX = (end[0] - longitude) * scale - startX;
  const lengthY = end[1] - latitude - startY;
  const squaredLength = lengthX * lengthX + lengthY * lengthY;
  const t = squaredLength > 0 ? clamp(-(startX * lengthX + startY * lengthY) / squaredLength, 0, 1) : 0;
  const gapX = startX + lengthX * t;
  const gapY = startY + lengthY * t;
  return gapX * gapX + gapY * gapY;
}

export function distanceToSegments(
  segments: readonly Segment[],
  longitude: Degrees,
  latitude: Degrees,
  scale: number,
): Degrees {
  let nearest = Infinity;
  for (const segment of segments) nearest = Math.min(nearest, squaredDistance(longitude, latitude, scale, segment));
  return Math.sqrt(nearest);
}
