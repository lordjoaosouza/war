import type { ArmyColor } from '../army/army-color.ts';
import type { ContinentId } from '../board/continents.ts';

export type ContinentsObjectiveId =
  | 'asia-southAmerica'
  | 'asia-africa'
  | 'northAmerica-africa'
  | 'northAmerica-oceania'
  | 'europe-oceania-another'
  | 'europe-southAmerica-another';

export interface ContinentsObjective {
  readonly kind: 'continents';
  readonly id: ContinentsObjectiveId;
  readonly continents: readonly ContinentId[];
  readonly plusAnother: boolean;
}

export interface TerritoriesObjective {
  readonly kind: 'territories';
  readonly id: 'empire';
  readonly territories: number;
}

export interface GarrisonsObjective {
  readonly kind: 'garrisons';
  readonly id: 'garrison';
  readonly territories: number;
  readonly armiesEach: number;
}

export interface EliminationObjective {
  readonly kind: 'elimination';
  readonly id: `eliminate-${ArmyColor}`;
  readonly color: ArmyColor;
}

export type Objective = ContinentsObjective | TerritoriesObjective | GarrisonsObjective | EliminationObjective;

export type ObjectiveId = Objective['id'];

export type ObjectiveOfKind<Kind extends Objective['kind']> = Extract<Objective, { kind: Kind }>;
