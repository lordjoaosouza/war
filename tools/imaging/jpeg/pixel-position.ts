import type { GridSize } from '../grid.ts';

export const MIDDLE_GRAY = 128;

export const nearestPixel = ({ width, height }: GridSize, x: number, y: number): number =>
  Math.min(height - 1, y) * width + Math.min(width - 1, x);
