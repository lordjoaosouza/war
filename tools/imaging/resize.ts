import { createGrid, type Grid, type GridSize } from './grid.ts';
import { clamp, lerp } from './interpolation.ts';

interface Sample {
  readonly before: number;
  readonly after: number;
  readonly t: number;
}

function sumOfBlock(grid: Grid, corner: number, blockWidth: number, blockHeight: number): number {
  let sum = 0;
  for (let y = 0; y < blockHeight; y++) {
    for (let x = 0; x < blockWidth; x++) sum += grid.values[corner + y * grid.width + x];
  }
  return sum;
}

function averageBlocks(grid: Grid, size: GridSize): Grid {
  const blockWidth = grid.width / size.width;
  const blockHeight = grid.height / size.height;
  const weight = 1 / (blockWidth * blockHeight);
  const resized = createGrid(size);
  for (let y = 0; y < size.height; y++) {
    for (let x = 0; x < size.width; x++) {
      const corner = y * blockHeight * grid.width + x * blockWidth;
      resized.values[y * size.width + x] = sumOfBlock(grid, corner, blockWidth, blockHeight) * weight;
    }
  }
  return resized;
}

function samplesAlong(length: number, sourceLength: number): Sample[] {
  const scale = sourceLength / length;
  return Array.from({ length }, (_, i) => {
    const position = clamp((i + 0.5) * scale - 0.5, 0, sourceLength - 1);
    const before = Math.floor(position);
    return { before, after: Math.min(sourceLength - 1, before + 1), t: position - before };
  });
}

function interpolate(grid: Grid, size: GridSize): Grid {
  const resized = createGrid(size);
  const columns = samplesAlong(size.width, grid.width);
  samplesAlong(size.height, grid.height).forEach((row, y) => {
    const above = row.before * grid.width;
    const below = row.after * grid.width;
    columns.forEach((column, x) => {
      const top = lerp(grid.values[above + column.before], grid.values[above + column.after], column.t);
      const bottom = lerp(grid.values[below + column.before], grid.values[below + column.after], column.t);
      resized.values[y * size.width + x] = lerp(top, bottom, row.t);
    });
  });
  return resized;
}

export function resize(grid: Grid, size: GridSize): Grid {
  const shrinksByWholeFactors =
    Number.isInteger(grid.width / size.width) && Number.isInteger(grid.height / size.height);
  return shrinksByWholeFactors ? averageBlocks(grid, size) : interpolate(grid, size);
}
