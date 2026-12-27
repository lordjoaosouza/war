import type { RandomSource } from './random-source.ts';

const DIE_FACES = 6;

export const rollDie = (random: RandomSource): number => random(DIE_FACES) + 1;

export const rollDiceHighestFirst = (count: number, random: RandomSource): number[] =>
  Array.from({ length: count }, () => rollDie(random)).sort((a, b) => b - a);
