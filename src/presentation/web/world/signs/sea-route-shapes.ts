import { SEA_ROUTES, type SeaRoute } from '#domain/board/connections.ts';
import { MAP_WIDTH, stackPosition, type MapPoint } from '../geometry/world-geometry.ts';

export type FlatShape = readonly MapPoint[];

export const BERING_CROSSING_Y = 52;

const DASH_PERIOD = 7.4;
const DASH_HALF_WIDTH = 0.72;
const FEWEST_DASHES = 3;
const DASH_START = 0.2;
const DASH_END = 0.8;

const BEYOND_THE_EDGE = 8;
const ARROW_BASE = 9;
const ARROW_TIP = 17;
const ARROW_HALF_HEIGHT = 4.4;

function dashesBetween([fromX, fromY]: MapPoint, [toX, toY]: MapPoint): readonly FlatShape[] {
  const length = Math.hypot(toX - fromX, toY - fromY);
  const alongX = (toX - fromX) / length;
  const alongY = (toY - fromY) / length;
  const count = Math.max(FEWEST_DASHES, Math.round(length / DASH_PERIOD));
  const period = length / count;
  const corner = (distance: number, side: number): MapPoint => [
    fromX + alongX * distance - alongY * side,
    fromY + alongY * distance + alongX * side,
  ];
  return Array.from({ length: count }, (_, i) => {
    const start = (i + DASH_START) * period;
    const end = (i + DASH_END) * period;
    return [
      corner(start, DASH_HALF_WIDTH),
      corner(end, DASH_HALF_WIDTH),
      corner(end, -DASH_HALF_WIDTH),
      corner(start, -DASH_HALF_WIDTH),
    ];
  });
}

const arrowHead = (baseX: number, tipX: number): FlatShape => [
  [baseX, BERING_CROSSING_Y - ARROW_HALF_HEIGHT],
  [tipX, BERING_CROSSING_Y],
  [baseX, BERING_CROSSING_Y + ARROW_HALF_HEIGHT],
];

const shapesAcrossTheEdges = (from: MapPoint, to: MapPoint): readonly FlatShape[] => [
  ...dashesBetween(from, [-BEYOND_THE_EDGE, BERING_CROSSING_Y]),
  ...dashesBetween(to, [MAP_WIDTH + BEYOND_THE_EDGE, BERING_CROSSING_Y]),
  arrowHead(-ARROW_BASE, -ARROW_TIP),
  arrowHead(MAP_WIDTH + ARROW_BASE, MAP_WIDTH + ARROW_TIP),
];

function shapesOf({ from, to, wrapsAroundTheMap }: SeaRoute): readonly FlatShape[] {
  const start = stackPosition(from);
  const end = stackPosition(to);
  return wrapsAroundTheMap ? shapesAcrossTheEdges(start, end) : dashesBetween(start, end);
}

export const seaRouteShapes = (): readonly FlatShape[] => SEA_ROUTES.flatMap(shapesOf);
