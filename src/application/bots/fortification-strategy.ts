import type { TerritoryId } from '#domain/board/territories.ts';
import type { Order } from '#domain/match/orders/order.ts';
import type { Battlefield } from './battlefield.ts';

type StepsToFront = ReadonlyMap<TerritoryId, number>;

function stepsToFront(field: Battlefield): StepsToFront {
  const frontline = field.ownTerritories.filter((territory) => field.enemiesAround(territory).length > 0);
  const steps = new Map<TerritoryId, number>(frontline.map((territory) => [territory, 0]));
  for (const [territory, distance] of steps)
    for (const ally of field.alliesAround(territory)) if (!steps.has(ally)) steps.set(ally, distance + 1);
  return steps;
}

export function fortificationOrder(field: Battlefield): Order {
  const steps = stepsToFront(field);
  const distance = (territory: TerritoryId): number => steps.get(territory) ?? 0;
  const movable = (Object.entries(field.secrets.movable) as [TerritoryId, number][]).toSorted(([, a], [, b]) => b - a);
  for (const [from, armies] of movable) {
    const closer = field.alliesAround(from).filter((ally) => distance(ally) < distance(from));
    if (closer.length === 0) continue;
    return { type: 'moveArmies', from, to: closer[Math.floor(field.chance() * closer.length)], armies };
  }
  return { type: 'endTurn' };
}
