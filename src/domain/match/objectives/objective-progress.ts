import type { ContinentId } from '../../board/continents.ts';
import type { PlayerId } from '../match.ts';

interface Tally {
  readonly current: number;
  readonly target: number;
}

export interface ContinentProgress extends Tally {
  readonly kind: 'continent';
  readonly continent: ContinentId;
  readonly ofChoice: boolean;
}

export interface TerritoriesProgress extends Tally {
  readonly kind: 'territories';
}

export interface GarrisonsProgress extends Tally {
  readonly kind: 'garrisons';
  readonly armiesEach: number;
}

export interface EliminationProgress {
  readonly kind: 'elimination';
  readonly player: PlayerId;
  readonly territoriesLeft: number;
}

export type TalliedProgress = ContinentProgress | TerritoriesProgress | GarrisonsProgress;

export type ObjectiveProgress = TalliedProgress | EliminationProgress;

export const isComplete = ({ current, target }: TalliedProgress): boolean => current >= target;
