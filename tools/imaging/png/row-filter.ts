import type { Channels } from '../bitmap.ts';

type Predictor = (left: number, above: number, aboveLeft: number) => number;

interface RowFilter {
  readonly type: number;
  readonly predict: Predictor;
}

export interface FilteredRow {
  readonly filterType: number;
  readonly residuals: Uint8Array;
  readonly cost: number;
}

const predictPaeth: Predictor = (left, above, aboveLeft) => {
  const estimate = left + above - aboveLeft;
  const toLeft = Math.abs(estimate - left);
  const toAbove = Math.abs(estimate - above);
  const toAboveLeft = Math.abs(estimate - aboveLeft);
  if (toLeft <= toAbove && toLeft <= toAboveLeft) return left;
  return toAbove <= toAboveLeft ? above : aboveLeft;
};

const ROW_FILTERS: Readonly<Record<string, RowFilter>> = {
  none: { type: 0, predict: () => 0 },
  sub: { type: 1, predict: (left) => left },
  up: { type: 2, predict: (_, above) => above },
  paeth: { type: 4, predict: predictPaeth },
};

const distanceFromZero = (residual: number): number => (residual < 128 ? residual : 256 - residual);

function applyFilter(filter: RowFilter, row: Uint8Array, rowAbove: Uint8Array, channels: Channels): FilteredRow {
  const residuals = new Uint8Array(row.length);
  let cost = 0;
  for (let i = 0; i < row.length; i++) {
    const left = i >= channels ? row[i - channels] : 0;
    const aboveLeft = i >= channels ? rowAbove[i - channels] : 0;
    residuals[i] = row[i] - filter.predict(left, rowAbove[i], aboveLeft);
    cost += distanceFromZero(residuals[i]);
  }
  return { filterType: filter.type, residuals, cost };
}

export const cheapestFilteredRow = (row: Uint8Array, rowAbove: Uint8Array, channels: Channels): FilteredRow =>
  Object.values(ROW_FILTERS)
    .map((filter) => applyFilter(filter, row, rowAbove, channels))
    .reduce((cheapest, candidate) => (candidate.cost < cheapest.cost ? candidate : cheapest));
