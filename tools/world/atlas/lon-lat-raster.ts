import { isInsideRing } from '../../imaging/ring.ts';
import type { Degrees } from '../geography/units.ts';
import type { LonLatPolygon, LonLatRing } from './natural-earth.ts';
import { crossingsOf } from './polygon-crossings.ts';
import {
  cellAt,
  columnAt,
  firstColumnCenteredEastOf,
  latitudeOfRow,
  longitudeOfColumn,
  RASTER_COLUMNS,
  RASTER_ROWS,
  rowAt,
} from './raster-cells.ts';

const EMPTY = 0;

export class LonLatRaster {
  private readonly cells = new Uint8Array(RASTER_COLUMNS * RASTER_ROWS);

  fill(polygons: readonly LonLatPolygon[], value: number): void {
    for (const polygon of polygons) {
      for (const [row, crossings] of crossingsOf(polygon)) this.fillRow(row, crossings, value);
    }
  }

  eraseInside(ring: LonLatRing): void {
    const columns = ring.map(([longitude]) => columnAt(longitude));
    const rows = ring.map(([, latitude]) => rowAt(latitude));
    for (let row = Math.min(...rows); row <= Math.max(...rows); row++) {
      for (let column = Math.min(...columns); column <= Math.max(...columns); column++) {
        const isInside = isInsideRing([longitudeOfColumn(column), latitudeOfRow(row)], ring);
        if (isInside) this.cells[cellAt(column, row)] = EMPTY;
      }
    }
  }

  valueAt(longitude: Degrees, latitude: Degrees): number {
    return this.cells[cellAt(columnAt(longitude), rowAt(latitude))];
  }

  private fillRow(row: number, crossings: readonly Degrees[], value: number): void {
    const columns = crossings.toSorted((a, b) => a - b).map(firstColumnCenteredEastOf);
    for (let i = 0; i + 1 < columns.length; i += 2) {
      for (let column = columns[i]; column < columns[i + 1]; column++) this.cells[cellAt(column, row)] = value;
    }
  }
}
