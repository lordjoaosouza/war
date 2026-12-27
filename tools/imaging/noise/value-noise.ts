import { lerp } from '../interpolation.ts';
import { COLUMN_MULTIPLIER, ROW_MULTIPLIER, scramble, SEED_MULTIPLIER } from './lattice-hash.ts';

const HIGHEST_HASH = 4294967295;

const fade = (t: number): number => t * t * (3 - 2 * t);

function valueAt(column: number, row: number, seed: number): number {
  const bits = Math.imul(column, COLUMN_MULTIPLIER) + Math.imul(row, ROW_MULTIPLIER) + Math.imul(seed, SEED_MULTIPLIER);
  return (scramble(bits) >>> 0) / HIGHEST_HASH;
}

export function valueNoise(x: number, y: number, seed: number): number {
  const column = Math.floor(x);
  const row = Math.floor(y);
  const u = fade(x - column);
  const top = lerp(valueAt(column, row, seed), valueAt(column + 1, row, seed), u);
  const bottom = lerp(valueAt(column, row + 1, seed), valueAt(column + 1, row + 1, seed), u);
  return lerp(top, bottom, fade(y - row)) * 2 - 1;
}
