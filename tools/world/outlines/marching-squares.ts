import type { Grid } from '../../imaging/grid.ts';
import type { Point } from '../../imaging/ring.ts';
import { SegmentChain } from './segment-chain.ts';

type Side = 'top' | 'right' | 'bottom' | 'left';
type Crossing = readonly [from: Side, to: Side];

const CROSSINGS_BY_CORNERS_ABOVE: readonly (readonly Crossing[])[] = [
  [],
  [['bottom', 'left']],
  [['right', 'bottom']],
  [['right', 'left']],
  [['top', 'right']],
  [
    ['top', 'left'],
    ['bottom', 'right'],
  ],
  [['top', 'bottom']],
  [['top', 'left']],
  [['left', 'top']],
  [['bottom', 'top']],
  [
    ['left', 'bottom'],
    ['right', 'top'],
  ],
  [['right', 'top']],
  [['left', 'right']],
  [['bottom', 'right']],
  [['left', 'bottom']],
  [],
];

function valueAt({ width, height, values }: Grid, x: number, y: number): number {
  const isOutside = x < 0 || y < 0 || x >= width || y >= height;
  return isOutside ? 0 : values[y * width + x];
}

function addCrossings(chain: SegmentChain, grid: Grid, level: number, x: number, y: number): void {
  const topLeft = valueAt(grid, x, y);
  const topRight = valueAt(grid, x + 1, y);
  const bottomRight = valueAt(grid, x + 1, y + 1);
  const bottomLeft = valueAt(grid, x, y + 1);
  const cornersAbove = [topLeft, topRight, bottomRight, bottomLeft].reduce(
    (corners, value) => corners * 2 + (value > level ? 1 : 0),
    0,
  );
  const crossings = CROSSINGS_BY_CORNERS_ABOVE[cornersAbove];
  if (crossings.length === 0) return;
  const shareFrom = (start: number, end: number): number => (level - start) / (end - start);
  const points: Readonly<Record<Side, Point>> = {
    top: [x + shareFrom(topLeft, topRight), y],
    right: [x + 1, y + shareFrom(topRight, bottomRight)],
    bottom: [x + shareFrom(bottomLeft, bottomRight), y + 1],
    left: [x, y + shareFrom(topLeft, bottomLeft)],
  };
  for (const [from, to] of crossings) chain.add(points[from], points[to]);
}

export function contourRings(grid: Grid, level: number): Point[][] {
  const chain = new SegmentChain();
  for (let y = -1; y < grid.height; y++) {
    for (let x = -1; x < grid.width; x++) addCrossings(chain, grid, level, x, y);
  }
  return chain.takeRings();
}
