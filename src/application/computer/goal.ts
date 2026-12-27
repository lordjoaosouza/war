import type { PlayerId } from '#domain/match/match.ts';
import type { ObjectiveProgress } from '#domain/match/objectives/objective-progress.ts';
import type { ObjectiveView } from '../contracts/match-view.ts';
import { SPOTS, isInside, type Spot } from './board-map.ts';
import type { Position } from './position.ts';

export interface Goal {
  covets(spot: Spot, owner: PlayerId): boolean;
  effortLeft(position: Position, armyValue: number): number;
}

type ProgressOf<Kind extends ObjectiveProgress['kind']> = Extract<ObjectiveProgress, { kind: Kind }>;

type GoalsByProgress = {
  readonly [Kind in ObjectiveProgress['kind']]: (items: readonly ProgressOf<Kind>[]) => Goal;
};

const EFFORT_PER_ENEMY_ARMY = 0.6;
const ANY_TERRITORY_DISCOUNT = 0.6;
const EFFORT_PER_THIN_GARRISON = 0.35;

const effortAgainst = (armies: number, armyValue: number): number => 1 + armies * armyValue * EFFORT_PER_ENEMY_ARMY;

const conquestOf = (covets: Goal['covets']): Goal => ({
  covets,
  effortLeft({ armies, owners, self }, armyValue) {
    let effort = 0;
    for (const spot of SPOTS)
      if (owners[spot] !== self && covets(spot, owners[spot])) effort += effortAgainst(armies[spot], armyValue);
    return effort;
  },
});

const expansionTo = (target: number, armiesEach: number): Goal => ({
  covets: () => false,
  effortLeft({ armies, owners, self }, armyValue) {
    const own = armies.filter((_, spot) => owners[spot] === self);
    const enemies = armies.filter((_, spot) => owners[spot] !== self);
    const garrisoned = own.filter((count) => count >= armiesEach).length;
    const missing = Math.max(0, target - own.length);
    const averageEnemy = enemies.reduce((sum, count) => sum + count, 0) / Math.max(1, enemies.length);
    const thinGarrisons = Math.max(0, target - missing - garrisoned);
    return (
      missing * effortAgainst(averageEnemy * ANY_TERRITORY_DISCOUNT, armyValue) +
      thinGarrisons * EFFORT_PER_THIN_GARRISON
    );
  },
});

const GOALS: GoalsByProgress = {
  continent(items) {
    const coveted = SPOTS.map((spot) => items.some(({ continent }) => isInside(spot, continent)));
    return conquestOf((spot) => coveted[spot]);
  },
  territories: ([{ target }]) => expansionTo(target, 1),
  garrisons: ([{ target, armiesEach }]) => expansionTo(target, armiesEach),
  elimination: ([{ player }]) => conquestOf((_spot, owner) => owner === player),
};

export function goalOf({ progress }: ObjectiveView): Goal {
  const pursue = GOALS[progress[0].kind] as (items: readonly ObjectiveProgress[]) => Goal;
  return pursue(progress);
}
