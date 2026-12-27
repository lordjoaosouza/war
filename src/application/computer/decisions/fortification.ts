import type { TerritoryId } from '#domain/board/territories.ts';
import { bestOf } from '../best-of.ts';
import { spotOf, territoryAt, type Spot } from '../board-map.ts';
import type { Position } from '../position.ts';
import type { Decision, Situation } from '../situation.ts';
import { WORTHWHILE_GAIN } from '../strategist.ts';

const STEPS_AHEAD = 2;
const NEXT_TURN_DISCOUNT = 0.5;

interface Movement {
  readonly from: Spot;
  readonly to: Spot;
  readonly armies: number;
}

const possibleMovements = ({ secrets, position }: Situation): Movement[] =>
  (Object.entries(secrets.movable) as [TerritoryId, number][]).flatMap(([territory, armies]) => {
    const from = spotOf(territory);
    return position.alliesAround(from).map((to) => ({ from, to, armies }));
  });

export const decideFortification: Decision = (situation) => {
  const { position, strategist } = situation;
  const potentialOf = (option: Position, { from, to }: Movement): number =>
    strategist.valueOf(option) +
    NEXT_TURN_DISCOUNT *
      (strategist.prospects(option, from, STEPS_AHEAD) + strategist.prospects(option, to, STEPS_AHEAD));
  const worthwhile = possibleMovements(situation)
    .map((movement) => {
      const moved = position.move(movement.from, movement.to, movement.armies);
      return { ...movement, gain: potentialOf(moved, movement) - potentialOf(position, movement) };
    })
    .filter(({ gain }) => gain > WORTHWHILE_GAIN);
  const chosen = bestOf(worthwhile, ({ gain }) => gain);
  if (!chosen) return { type: 'endTurn' };
  const { from, to, armies } = chosen;
  return { type: 'moveArmies', from: territoryAt(from), to: territoryAt(to), armies };
};
