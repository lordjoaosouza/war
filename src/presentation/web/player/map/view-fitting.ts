import { MathUtils } from 'three';
import type { GroundProjection, MapView, ScenePoint } from './ground-projection.ts';
import { MAP_HALF_HEIGHT, MAP_HALF_WIDTH, NEAREST_DISTANCE } from './view-limits.ts';

export interface ScreenMargins {
  readonly sides: number;
  readonly top: number;
  readonly bottom: number;
}

const FARTHEST_FITTING_DISTANCE = 420;
const STARTING_DISTANCE = 100;
const ITERATIONS = 14;

const MAP_CORNERS: readonly ScenePoint[] = [
  [-MAP_HALF_WIDTH, 0, -MAP_HALF_HEIGHT],
  [MAP_HALF_WIDTH, 0, -MAP_HALF_HEIGHT],
  [-MAP_HALF_WIDTH, 0, MAP_HALF_HEIGHT],
  [MAP_HALF_WIDTH, 0, MAP_HALF_HEIGHT],
];
const WHOLE_MAP_MARGINS: ScreenMargins = { sides: 6, top: 10, bottom: 10 };

function improveFit(
  projection: GroundProjection,
  points: readonly ScenePoint[],
  { sides, top, bottom }: ScreenMargins,
  view: MapView,
): MapView {
  const { width, height } = projection;
  const screenPoints = points.map((point) => projection.screenAt(point, view));
  const xs = screenPoints.map(([x]) => x);
  const ys = screenPoints.map(([, y]) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [upper, lower] = [Math.min(...ys), Math.max(...ys)];
  const subject = projection.groundAt((left + right) / 2, (upper + lower) / 2, view);
  const center = projection.groundAt(width / 2, (top + height - bottom) / 2, view);
  const overflow = Math.max((right - left) / (width - sides * 2), (lower - upper) / (height - top - bottom));
  return {
    x: view.x + (subject.x - center.x),
    z: view.z + (subject.z - center.z),
    distance: view.distance * overflow,
  };
}

export function fitView(
  projection: GroundProjection,
  points: readonly ScenePoint[],
  margins: ScreenMargins,
  nearest = NEAREST_DISTANCE,
): MapView {
  const [[x, , z]] = points;
  let view: MapView = { x, z, distance: STARTING_DISTANCE };
  for (let iteration = 0; iteration < ITERATIONS; iteration++) {
    const improved = improveFit(projection, points, margins, view);
    view = { ...improved, distance: MathUtils.clamp(improved.distance, nearest, FARTHEST_FITTING_DISTANCE) };
  }
  return view;
}

export const wholeMapDistance = (projection: GroundProjection): number =>
  fitView(projection, MAP_CORNERS, WHOLE_MAP_MARGINS).distance;
