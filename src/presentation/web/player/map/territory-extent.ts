import type { TerritoryId } from '#domain/board/territories.ts';
import { DEFAULT_LABEL_SIZE, LABEL_PLACEMENTS } from '../../world/geometry/label-placements.ts';
import { mainlandBounds, stackPosition } from '../../world/geometry/world-geometry.ts';
import { MEAN_GROUND_HEIGHT, toSceneX, toSceneZ } from '../../world/scene-space.ts';
import type { ScenePoint } from './ground-projection.ts';

export type NameLengthOf = (territory: TerritoryId) => number;

const STACK_HEADROOM = 3.4;
const STACK_BACK_MARGIN = 10;
const NAME_BESIDE_THE_LAND = 20;
const LETTER_WIDTH = 0.3;

const toPoint = (mapX: number, mapY: number, height: number): ScenePoint => [toSceneX(mapX), height, toSceneZ(mapY)];

export function pointsToShow(territory: TerritoryId, nameLengthOf: NameLengthOf): readonly ScenePoint[] {
  const { left, top, right, bottom } = mainlandBounds([territory]);
  const [stackX, stackY] = stackPosition(territory);
  const { offsetX = 0, offsetY = 0, size = DEFAULT_LABEL_SIZE } = LABEL_PLACEMENTS[territory];
  const landAndStack = [
    toPoint(left, top, MEAN_GROUND_HEIGHT),
    toPoint(right, top, MEAN_GROUND_HEIGHT),
    toPoint(left, bottom, 0),
    toPoint(right, bottom, 0),
    toPoint(stackX, stackY - STACK_BACK_MARGIN, MEAN_GROUND_HEIGHT + STACK_HEADROOM),
  ];
  if (Math.abs(offsetX) <= NAME_BESIDE_THE_LAND) return landAndStack;
  const nameEnd = stackX + offsetX + Math.sign(offsetX) * LETTER_WIDTH * size * nameLengthOf(territory);
  return [...landAndStack, toPoint(nameEnd, stackY + offsetY, MEAN_GROUND_HEIGHT)];
}
