import type { TerritoryId } from '#domain/board/territories.ts';
import { LABEL_PLACEMENTS } from './label-placements.ts';
import shapes from './shapes.json' with { type: 'json' };

export type MapPoint = readonly [x: number, y: number];
export type Ring = readonly MapPoint[];
export type Polygon = readonly Ring[];

export interface Bounds {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

export const MAP_WIDTH = shapes.width;
export const MAP_HEIGHT = shapes.height;
export const WORLD_FRAME = shapes.world;

const toRing = (coordinates: readonly number[]): Ring =>
  Array.from({ length: coordinates.length / 2 }, (_, i): MapPoint => [coordinates[i * 2], coordinates[i * 2 + 1]]);

export const OUTLINES = Object.fromEntries(
  Object.entries(shapes.territories).map(([id, polygons]) => [id, polygons.map((polygon) => polygon.map(toRing))]),
) as unknown as Readonly<Record<TerritoryId, readonly Polygon[]>>;

export const stackPosition = (territory: TerritoryId): MapPoint => LABEL_PLACEMENTS[territory].stack;

const outerRing = ([ring]: Polygon): Ring => ring;

function boundsOfPoints(points: readonly MapPoint[]): Bounds {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
}

export const mainlandBounds = (territories: readonly TerritoryId[]): Bounds =>
  boundsOfPoints(territories.flatMap((id) => outerRing(OUTLINES[id][0])));

export const fullBounds = (territories: readonly TerritoryId[]): Bounds =>
  boundsOfPoints(territories.flatMap((id) => OUTLINES[id].flatMap(outerRing)));
