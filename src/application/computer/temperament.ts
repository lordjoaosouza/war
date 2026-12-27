import type { ComputerLevel } from './computer-level.ts';

export interface Temperament {
  readonly ambition: number;
  readonly caution: number;
  readonly foresight: number;
  readonly distraction: number;
  readonly battlesPerTurn: number;
}

export const TEMPERAMENTS: Readonly<Record<ComputerLevel, Temperament>> = {
  easy: { ambition: 12, caution: 0, foresight: 0, distraction: 10, battlesPerTurn: 3 },
  medium: { ambition: 18, caution: 0.4, foresight: 0, distraction: 5, battlesPerTurn: 6 },
  hard: { ambition: 50, caution: 0.8, foresight: 0.6, distraction: 0, battlesPerTurn: 15 },
};
