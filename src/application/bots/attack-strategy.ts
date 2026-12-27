import type { TerritoryId } from '#domain/board/territories.ts';
import { MAXIMUM_DICE } from '#domain/match/match-limits.ts';
import type { Order } from '#domain/match/orders/order.ts';
import { GUARD_ARMIES } from '#domain/match/turn/fortification.ts';
import type { Battlefield } from './battlefield.ts';

const MINIMUM_ARMIES_TO_ATTACK = 3;
const MINIMUM_ADVANTAGE = 1;

interface AttackOption {
  readonly from: TerritoryId;
  readonly to: TerritoryId;
  readonly score: number;
}

const attackersOn = (field: Battlefield, territory: TerritoryId): number => field.armiesOn(territory) - GUARD_ARMIES;

const attackOptions = (field: Battlefield): AttackOption[] =>
  field.ownTerritories
    .filter((from) => field.armiesOn(from) >= MINIMUM_ARMIES_TO_ATTACK)
    .flatMap((from) =>
      field
        .enemiesAround(from)
        .map((to) => ({ from, to, advantage: attackersOn(field, from) - field.armiesOn(to) }))
        .filter(({ advantage }) => advantage >= MINIMUM_ADVANTAGE)
        .map(({ to, advantage }) => ({ from, to, score: advantage + field.interestIn(to) })),
    );

export function attackOrder(field: Battlefield): Order {
  const [first, ...others] = attackOptions(field);
  if (!first) return { type: 'finishAttack' };
  const { from, to } = others.reduce((best, option) => (option.score > best.score ? option : best), first);
  return { type: 'attack', from, to, dice: Math.min(MAXIMUM_DICE, attackersOn(field, from)) };
}
