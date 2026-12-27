import type { TerritoryId } from '#domain/board/territories.ts';
import { blur } from '../../imaging/blur.ts';
import { isInsideRing, signedArea, type Point, type Ring } from '../../imaging/ring.ts';
import { WORLD_FRAME } from '../projection/board-projection.ts';
import type { TerritoryMap } from '../territories/territory-map.ts';
import { contourRings } from './marching-squares.ts';
import { simplifyRing } from './simplify-ring.ts';
import { cutSilhouettes, SILHOUETTE_MARGIN, type Silhouette } from './territory-silhouettes.ts';

export type Polygon = readonly [outer: Ring, ...holes: Ring[]];

export interface TerritoryOutline {
  readonly territory: TerritoryId;
  readonly polygons: readonly Polygon[];
}

const SMOOTHING = 0.55;
const COASTLINE_LEVEL = 0.5;
const TOLERANCE = 0.32;
const FEWEST_POINTS = 4;
const SMALLEST_AREA = 7;

const areaOf = (ring: Ring): number => Math.abs(signedArea(ring));

function ringsOf({ mask, left, top }: Silhouette, cellsPerUnit: number): Ring[] {
  const toBoard = ([x, y]: Point): Point => [
    (x - SILHOUETTE_MARGIN + left + 0.5) / cellsPerUnit + WORLD_FRAME.x,
    (y - SILHOUETTE_MARGIN + top + 0.5) / cellsPerUnit + WORLD_FRAME.y,
  ];
  return contourRings(blur(mask, SMOOTHING * cellsPerUnit), COASTLINE_LEVEL)
    .map((ring) => simplifyRing(ring, TOLERANCE * cellsPerUnit).map(toBoard))
    .filter((ring) => ring.length >= FEWEST_POINTS && areaOf(ring) > SMALLEST_AREA)
    .sort((a, b) => areaOf(b) - areaOf(a));
}

function groupIntoPolygons(rings: readonly Ring[]): Polygon[] {
  const [largest] = rings;
  const orientation = Math.sign(signedArea(largest));
  const oriented = orientation < 0 ? rings.map((ring) => ring.toReversed()) : rings;
  const holes = oriented.filter((ring) => signedArea(ring) < 0);
  return oriented
    .filter((ring) => signedArea(ring) > 0)
    .map((outer) => [outer, ...holes.filter(([start]) => isInsideRing(start, outer))]);
}

export const outlineTerritories = (map: TerritoryMap): TerritoryOutline[] =>
  cutSilhouettes(map).map((silhouette) => {
    const rings = ringsOf(silhouette, map.cellsPerUnit);
    if (rings.length === 0) throw new Error(`${silhouette.territory} became too small to outline`);
    return { territory: silhouette.territory, polygons: groupIntoPolygons(rings) };
  });
