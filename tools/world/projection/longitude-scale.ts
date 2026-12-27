import { toRadians } from '../../imaging/angles.ts';
import type { Degrees } from '../geography/units.ts';

export const longitudeScale = (latitude: Degrees): number => Math.cos(toRadians(latitude));
