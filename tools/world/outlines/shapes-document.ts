import type { Ring } from '../../imaging/ring.ts';
import { BOARD_HEIGHT, BOARD_WIDTH, WORLD_FRAME } from '../projection/board-projection.ts';
import type { TerritoryOutline } from './territory-outlines.ts';

const toOneDecimal = (value: number): number => Math.round(value * 10) / 10;

const flatCoordinates = (ring: Ring): number[] => ring.flatMap((point) => point.map(toOneDecimal));

export const serializeShapes = (outlines: readonly TerritoryOutline[]): string =>
  JSON.stringify({
    width: BOARD_WIDTH,
    height: BOARD_HEIGHT,
    world: WORLD_FRAME,
    territories: Object.fromEntries(
      outlines.map(({ territory, polygons }) => [territory, polygons.map((polygon) => polygon.map(flatCoordinates))]),
    ),
  });
