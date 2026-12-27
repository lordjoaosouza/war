import type { GridSize } from '../imaging/grid.ts';
import { resize } from '../imaging/resize.ts';

export interface LandMask extends GridSize {
  readonly cells: Uint8Array;
}

const HALF = 0.5;

export function shrinkLand(land: LandMask, width: number, halfCoveredCellsAre: 'land' | 'sea'): LandMask {
  if (width === land.width) return land;
  const { width: fullWidth, height: fullHeight, cells } = land;
  const size = { width, height: width / 2 };
  const coverage = resize({ width: fullWidth, height: fullHeight, values: new Float32Array(cells) }, size).values;
  const isLand = (share: number): boolean => share > HALF || (share === HALF && halfCoveredCellsAre === 'land');
  return { ...size, cells: new Uint8Array(coverage.map((share) => (isLand(share) ? 1 : 0))) };
}
