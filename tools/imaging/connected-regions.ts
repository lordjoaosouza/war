import type { GridSize } from './grid.ts';

export interface Region {
  readonly value: number;
  readonly cells: readonly number[];
}

function regionFrom(start: number, { width, height }: GridSize, values: ArrayLike<number>, seen: Uint8Array): Region {
  const value = values[start];
  const cells = [start];
  const visit = (cell: number): void => {
    if (seen[cell] || values[cell] !== value) return;
    seen[cell] = 1;
    cells.push(cell);
  };
  seen[start] = 1;
  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    const x = cell % width;
    if (x > 0) visit(cell - 1);
    if (x < width - 1) visit(cell + 1);
    if (cell >= width) visit(cell - width);
    if (cell < width * (height - 1)) visit(cell + width);
  }
  return { value, cells };
}

export function connectedRegions(size: GridSize, values: ArrayLike<number>): Region[] {
  const seen = new Uint8Array(size.width * size.height);
  const regions: Region[] = [];
  for (let cell = 0; cell < seen.length; cell++) {
    if (!seen[cell]) regions.push(regionFrom(cell, size, values, seen));
  }
  return regions;
}
