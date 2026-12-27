import { AFRICAN_RANGES } from './african-ranges.ts';
import { AUSTRALASIAN_RANGES } from './australasian-ranges.ts';
import { EAST_AND_SOUTH_ASIAN_RANGES } from './east-and-south-asian-ranges.ts';
import { EUROPEAN_RANGES } from './european-ranges.ts';
import { MALAY_ARCHIPELAGO_RANGES } from './malay-archipelago-ranges.ts';
import type { MountainRange } from './mountain-range.ts';
import { NORTH_AMERICAN_RANGES } from './north-american-ranges.ts';
import { SIBERIAN_RANGES } from './siberian-ranges.ts';
import { SOUTH_AMERICAN_RANGES } from './south-american-ranges.ts';
import { WEST_AND_CENTRAL_ASIAN_RANGES } from './west-and-central-asian-ranges.ts';

export const MOUNTAIN_RANGES_BY_REGION: readonly Readonly<Record<string, MountainRange>>[] = [
  SOUTH_AMERICAN_RANGES,
  NORTH_AMERICAN_RANGES,
  EUROPEAN_RANGES,
  WEST_AND_CENTRAL_ASIAN_RANGES,
  SIBERIAN_RANGES,
  EAST_AND_SOUTH_ASIAN_RANGES,
  MALAY_ARCHIPELAGO_RANGES,
  AFRICAN_RANGES,
  AUSTRALASIAN_RANGES,
];
