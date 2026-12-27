import { clamp } from '../../imaging/interpolation.ts';
import type { Degrees } from '../geography/units.ts';

const CELLS_PER_DEGREE = 30;

export const RASTER_COLUMNS = 360 * CELLS_PER_DEGREE;
export const RASTER_ROWS = 180 * CELLS_PER_DEGREE;

const wrapAround = (value: number, turn: number): number => ((value % turn) + turn) % turn;

export const columnAt = (longitude: Degrees): number =>
  Math.min(RASTER_COLUMNS - 1, Math.floor(wrapAround(longitude + 180, 360) * CELLS_PER_DEGREE));

export const rowAt = (latitude: Degrees): number =>
  clamp(Math.floor((90 - latitude) * CELLS_PER_DEGREE), 0, RASTER_ROWS - 1);

export const cellAt = (column: number, row: number): number =>
  row * RASTER_COLUMNS + wrapAround(column, RASTER_COLUMNS);

export const longitudeOfColumn = (column: number): Degrees => (column + 0.5) / CELLS_PER_DEGREE - 180;

export const latitudeOfRow = (row: number): Degrees => 90 - (row + 0.5) / CELLS_PER_DEGREE;

export const firstColumnCenteredEastOf = (longitude: Degrees): number =>
  Math.round((longitude + 180) * CELLS_PER_DEGREE);

export const firstRowCenteredSouthOf = (latitude: Degrees): number =>
  Math.ceil((90 - latitude) * CELLS_PER_DEGREE - 0.5);
