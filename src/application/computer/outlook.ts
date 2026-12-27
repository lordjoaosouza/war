import type { MatchView, SecretView } from '../contracts/match-view.ts';
import { BORDERS, SPOTS } from './board-map.ts';
import { goalOf, type Goal } from './goal.ts';
import type { Position } from './position.ts';
import type { Temperament } from './temperament.ts';

export interface Outlook {
  readonly goal: Goal;
  readonly ambition: number;
  readonly caution: number;
  readonly armyValue: number;
  readonly interest: readonly number[];
}

const CALM_ROUNDS = 6;
const AMBITION_PER_LATE_ROUND = 10;
const BOLDNESS_PER_LATE_ROUND = 0.12;
const CROWD_TOLERANCE = 0.3;
const INTEREST_FADE = 0.6;
const FARTHEST_INTEREST = 8;

export const lateRounds = (round: number): number => Math.max(0, round - CALM_ROUNDS);

function valueOfAnArmy({ armies }: Position): number {
  const average = armies.reduce((sum, count) => sum + count, 0) / armies.length;
  return (1 + CROWD_TOLERANCE) / (Math.max(1, average) + CROWD_TOLERANCE);
}

function interestAround(position: Position, goal: Goal): readonly number[] {
  let interest = SPOTS.map((spot) => Number(!position.isOwn(spot) && goal.covets(spot, position.owners[spot])));
  for (let step = 0; step < FARTHEST_INTEREST; step++)
    interest = interest.map((own, spot) =>
      Math.max(own, ...BORDERS[spot].map((neighbor) => interest[neighbor] * INTEREST_FADE)),
    );
  return interest;
}

export function outlookOn(
  position: Position,
  { round }: MatchView,
  { objective }: SecretView,
  { ambition, caution }: Temperament,
): Outlook {
  const goal = goalOf(objective);
  const boldness = 1 + lateRounds(round) * BOLDNESS_PER_LATE_ROUND;
  return {
    goal,
    ambition: ambition * (1 + lateRounds(round) * AMBITION_PER_LATE_ROUND),
    caution: caution / boldness,
    armyValue: valueOfAnArmy(position) / boldness,
    interest: interestAround(position, goal),
  };
}
