import type { RandomSource } from '#domain/random/random-source.ts';

const DIE_FACES = 6;
const UINT32_RANGE = 2 ** 32;

export function seededRandom(seed: number): RandomSource {
  let state = seed >>> 0;
  return (exclusiveMaximum) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) / UINT32_RANGE) * exclusiveMaximum);
  };
}

export function seededChance(seed: number): () => number {
  const random = seededRandom(seed);
  const resolution = 1_000_000;
  return () => random(resolution) / resolution;
}

export function loadedDice(...values: number[]): RandomSource {
  const fallback = seededRandom(1);
  return (exclusiveMaximum) => {
    const loaded = exclusiveMaximum === DIE_FACES ? values.shift() : undefined;
    return loaded === undefined ? fallback(exclusiveMaximum) : loaded - 1;
  };
}
