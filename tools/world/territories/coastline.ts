import { blur } from '../../imaging/blur.ts';
import { connectedRegions } from '../../imaging/connected-regions.ts';
import { createGrid, type Grid, type GridSize } from '../../imaging/grid.ts';
import type { LonLatRaster } from '../atlas/lon-lat-raster.ts';
import type { Coordinates } from '../fields/coordinates.ts';
import type { Degrees } from '../geography/units.ts';
import type { LandMask } from '../land-mask.ts';

const NORTHERN_LIMIT: Degrees = 84.5;
const SOUTHERN_LIMIT: Degrees = -57;
const SMOOTHING = 0.42;
const LAND_THRESHOLD = 0.43;
const SMALLEST_ISLAND_AREA = 1.1;
const SMALLEST_LAKE_AREA = 9;

const CELL_QUARTERS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
] as const;

function quarterStep(before: Degrees, after: Degrees): Degrees {
  const step = (after - before) / 8;
  return Number.isNaN(step) ? 0 : step;
}

function landShareAt(land: LonLatRaster, { longitudes, latitudes }: Coordinates, cell: number, width: number): number {
  const stepEast = quarterStep(longitudes[cell - 1], longitudes[cell + 1]);
  const stepSouth = quarterStep(latitudes[cell - width], latitudes[cell + width]);
  let landQuarters = 0;
  for (const [across, down] of CELL_QUARTERS) {
    landQuarters += land.valueAt(longitudes[cell] + across * stepEast, latitudes[cell] + down * stepSouth);
  }
  return landQuarters / CELL_QUARTERS.length;
}

function landCoverage(land: LonLatRaster, size: GridSize, coordinates: Coordinates): Grid {
  const { width, height } = size;
  const coverage = createGrid(size);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const cell = y * width + x;
      const latitude = coordinates.latitudes[cell];
      const isWithinLimits = latitude >= SOUTHERN_LIMIT && latitude <= NORTHERN_LIMIT;
      if (isWithinLimits) coverage.values[cell] = landShareAt(land, coordinates, cell, width);
    }
  }
  return coverage;
}

function dropSpeckles(land: LandMask, cellsPerUnit: number): void {
  for (const { value, cells } of connectedRegions(land, land.cells)) {
    const smallestArea = value === 1 ? SMALLEST_ISLAND_AREA : SMALLEST_LAKE_AREA;
    if (cells.length >= smallestArea * cellsPerUnit * cellsPerUnit) continue;
    for (const cell of cells) land.cells[cell] = 1 - value;
  }
}

export function traceCoastline(
  raster: LonLatRaster,
  size: GridSize,
  coordinates: Coordinates,
  cellsPerUnit: number,
): LandMask {
  const coverage = blur(landCoverage(raster, size, coordinates), SMOOTHING * cellsPerUnit);
  const land = { ...size, cells: new Uint8Array(coverage.values.map((share) => (share > LAND_THRESHOLD ? 1 : 0))) };
  dropSpeckles(land, cellsPerUnit);
  return land;
}
