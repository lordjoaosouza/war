import type { GridSize } from '../../imaging/grid.ts';
import { WORLD_FRAME } from './board-projection.ts';

export const cellsPerUnitOf = ({ width }: GridSize): number => width / WORLD_FRAME.width;

export const cellSizeOf = ({ width }: GridSize): number => WORLD_FRAME.width / width;
