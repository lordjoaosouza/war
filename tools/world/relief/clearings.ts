import type { Grid } from '../../imaging/grid.ts';
import { falling, lerp } from '../../imaging/interpolation.ts';
import type { Point } from '../../imaging/ring.ts';
import type { LandMask } from '../land-mask.ts';
import { WORLD_FRAME } from '../projection/board-projection.ts';
import { cellsPerUnitOf } from '../projection/board-scale.ts';

const FLAT_RADIUS = 6;
const OUTER_RADIUS = 13;
const STRENGTH = 0.86;

const flattening = falling(FLAT_RADIUS, OUTER_RADIUS);

function flattenAround([boardX, boardY]: Point, heights: Grid, surroundings: Grid, land: LandMask): void {
  const { width, values } = heights;
  const cellsPerUnit = cellsPerUnitOf(heights);
  const centerX = (boardX - WORLD_FRAME.x) * cellsPerUnit;
  const centerY = (boardY - WORLD_FRAME.y) * cellsPerUnit;
  const level = surroundings.values[Math.round(centerY) * width + Math.round(centerX)];
  const reach = Math.ceil(OUTER_RADIUS * cellsPerUnit);
  for (let y = Math.floor(centerY) - reach; y <= centerY + reach; y++) {
    for (let x = Math.floor(centerX) - reach; x <= centerX + reach; x++) {
      const cell = y * width + x;
      if (!land.cells[cell]) continue;
      const distance = Math.hypot(x - centerX, y - centerY) / cellsPerUnit;
      values[cell] = lerp(values[cell], level, STRENGTH * flattening(distance));
    }
  }
}

export function flattenClearings(
  clearings: readonly Point[],
  heights: Grid,
  surroundings: Grid,
  land: LandMask,
): void {
  for (const center of clearings) flattenAround(center, heights, surroundings, land);
}
