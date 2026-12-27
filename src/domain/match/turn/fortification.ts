import { neighborsOf } from '../../board/adjacency.ts';
import type { TerritoryId } from '../../board/territories.ts';
import { territoriesOwnedBy } from '../match-queries.ts';
import type { Match, PlayerId } from '../match.ts';

export const GUARD_ARMIES = 1;

export function armiesFreeToMove(match: Match, territory: TerritoryId): number {
  const arrivals = match.movements.filter(({ to }) => to === territory);
  const arrived = arrivals.reduce((sum, { armies }) => sum + armies, 0);
  return Math.max(0, match.board[territory].armies - Math.max(GUARD_ARMIES, arrived));
}

export function movableArmies(match: Match, player: PlayerId): Partial<Record<TerritoryId, number>> {
  const hasOwnNeighbor = (territory: TerritoryId): boolean =>
    neighborsOf(territory).some((neighbor) => match.board[neighbor].owner === player);
  const movable = territoriesOwnedBy(match, player)
    .filter(hasOwnNeighbor)
    .map((territory) => [territory, armiesFreeToMove(match, territory)] as const)
    .filter(([, armies]) => armies > 0);
  return Object.fromEntries(movable);
}
