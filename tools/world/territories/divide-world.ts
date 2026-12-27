import { rasterizeLand } from '../atlas/land-raster.ts';
import { sampleCoordinates } from '../fields/coordinates.ts';
import { toLonLatWithinMap, WORLD_FRAME } from '../projection/board-projection.ts';
import { cellsPerUnitOf } from '../projection/board-scale.ts';
import { claimLand } from './claim-land.ts';
import { traceCoastline } from './coastline.ts';
import { mergeFragments, sinkIslets } from './fragments.ts';
import { openStraits } from './open-straits.ts';
import { smoothBorders } from './smooth-borders.ts';
import type { TerritoryMap } from './territory-map.ts';
import { thickenIslands } from './thicken-islands.ts';

export function divideWorld(width: number): TerritoryMap {
  const size = { width, height: width / 2 };
  const cellsPerUnit = cellsPerUnitOf(size);
  const coordinates = sampleCoordinates(size, (column, row) =>
    toLonLatWithinMap(WORLD_FRAME.x + (column + 0.5) / cellsPerUnit, WORLD_FRAME.y + (row + 0.5) / cellsPerUnit),
  );
  const land = traceCoastline(rasterizeLand(), size, coordinates, cellsPerUnit);
  const map = claimLand(land, coordinates, cellsPerUnit);
  mergeFragments(map);
  thickenIslands(map, coordinates);
  openStraits(map);
  sinkIslets(map);
  smoothBorders(map);
  return map;
}
