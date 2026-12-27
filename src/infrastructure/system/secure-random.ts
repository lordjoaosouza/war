import { randomInt } from 'node:crypto';
import type { RandomSource } from '#domain/random/random-source.ts';

export const secureRandom: RandomSource = (exclusiveMaximum) => randomInt(exclusiveMaximum);
