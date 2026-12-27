import { COLUMN_MULTIPLIER, ROW_MULTIPLIER, scramble, SEED_MULTIPLIER } from './lattice-hash.ts';

const DIRECTIONS = 256;
const AMPLITUDE = 1.5;

const angleOf = (direction: number): number => (direction / DIRECTIONS) * Math.PI * 2;

const GRADIENT_X = Float32Array.from({ length: DIRECTIONS }, (_, direction) => Math.cos(angleOf(direction)));
const GRADIENT_Y = Float32Array.from({ length: DIRECTIONS }, (_, direction) => Math.sin(angleOf(direction)));

const fade = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);

function directionAt(column: number, row: number, seed: number): number {
  const bits = Math.imul(column, COLUMN_MULTIPLIER) ^ Math.imul(row, ROW_MULTIPLIER) ^ Math.imul(seed, SEED_MULTIPLIER);
  return scramble(bits) & (DIRECTIONS - 1);
}

function slopeFrom(column: number, row: number, seed: number, offsetX: number, offsetY: number): number {
  const direction = directionAt(column, row, seed);
  return GRADIENT_X[direction] * offsetX + GRADIENT_Y[direction] * offsetY;
}

export function gradientNoise(x: number, y: number, seed: number): number {
  const column = Math.floor(x);
  const row = Math.floor(y);
  const fromLeft = x - column;
  const fromTop = y - row;
  const fromRight = fromLeft - 1;
  const fromBottom = fromTop - 1;
  const u = fade(fromLeft);
  const topLeft = slopeFrom(column, row, seed, fromLeft, fromTop);
  const topStep = (slopeFrom(column + 1, row, seed, fromRight, fromTop) - topLeft) * u;
  const bottomLeft = slopeFrom(column, row + 1, seed, fromLeft, fromBottom);
  const bottom = bottomLeft + (slopeFrom(column + 1, row + 1, seed, fromRight, fromBottom) - bottomLeft) * u;
  return (topLeft + topStep + (bottom - topLeft - topStep) * fade(fromTop)) * AMPLITUDE;
}
