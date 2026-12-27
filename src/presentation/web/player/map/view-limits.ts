import { MathUtils } from 'three';
import { MAP_HEIGHT, MAP_WIDTH } from '../../world/geometry/world-geometry.ts';
import { SCENE_UNITS_PER_MAP_UNIT } from '../../world/scene-space.ts';
import type { GroundProjection, MapView } from './ground-projection.ts';

export const NEAREST_DISTANCE = 20;
export const MAP_HALF_WIDTH = (MAP_WIDTH / 2) * SCENE_UNITS_PER_MAP_UNIT;
export const MAP_HALF_HEIGHT = (MAP_HEIGHT / 2) * SCENE_UNITS_PER_MAP_UNIT;

const SEA_MARGIN = 4;

function keepInside(position: number, before: number, after: number, halfMap: number): number {
  const lowest = -halfMap - SEA_MARGIN + before;
  const highest = halfMap + SEA_MARGIN - after;
  return lowest > highest ? (lowest + highest) / 2 : MathUtils.clamp(position, lowest, highest);
}

export const limitDistance = (distance: number, farthest: number): number =>
  MathUtils.clamp(distance, NEAREST_DISTANCE, farthest);

export function keepOverMap(projection: GroundProjection, wanted: MapView, farthest: number): MapView {
  const { width, height } = projection;
  const view = { ...wanted, distance: limitDistance(wanted.distance, farthest) };
  const side = view.x - projection.groundAt(0, height / 2, view).x;
  const back = view.z - projection.groundAt(width / 2, 0, view).z;
  const front = projection.groundAt(width / 2, height, view).z - view.z;
  return {
    x: keepInside(view.x, side, side, MAP_HALF_WIDTH),
    z: keepInside(view.z, back, front, MAP_HALF_HEIGHT),
    distance: view.distance,
  };
}
