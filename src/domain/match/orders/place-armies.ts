import { CONTINENT_IDS } from '../../board/continents.ts';
import { continentOf, type TerritoryId } from '../../board/territories.ts';
import { HAND_LIMIT } from '../../cards/trade-value.ts';
import type { Match, Placement } from '../match.ts';
import { armiesReservedFor, drawFromPool, totalArmies } from '../reinforcement/reinforcement-pool.ts';
import { claimObjective } from '../results/victory.ts';
import { RuleViolationError } from '../rule-violation.ts';
import type { OrderHandler } from './order.ts';
import { requireCount, requireOwnTerritory, requirePhase } from './requirements.ts';

function requireArmiesFor({ pool }: Match, territory: TerritoryId): number {
  if (totalArmies(pool) === 0) throw new RuleViolationError({ code: 'nothingLeftToPlace' });
  const available = pool.free + armiesReservedFor(pool, continentOf(territory));
  if (available > 0) return available;
  const continents = CONTINENT_IDS.filter((continent) => armiesReservedFor(pool, continent) > 0);
  throw new RuleViolationError({ code: 'onlyInContinents', continents });
}

function recordPlacement({ placements }: Match, territory: TerritoryId, placed: Placement): void {
  const previous = placements[territory] ?? { fromFree: 0, fromContinent: 0 };
  placements[territory] = {
    fromFree: previous.fromFree + placed.fromFree,
    fromContinent: previous.fromContinent + placed.fromContinent,
  };
}

export const placeArmies: OrderHandler<'placeArmies'> = (context, { territory, armies }) => {
  const { match, player, events } = context;
  requirePhase(match, 'reinforcement');
  if (player.hand.length >= HAND_LIMIT)
    throw new RuleViolationError({ code: 'tradeBeforePlacing', handLimit: HAND_LIMIT });
  requireOwnTerritory(context, territory);
  requireCount(armies, requireArmiesFor(match, territory), { code: 'tooManyToPlace' });
  recordPlacement(match, territory, drawFromPool(match.pool, continentOf(territory), armies));
  match.board[territory].armies += armies;
  events.push({ type: 'armiesPlaced', player: player.id, territory, armies });
  claimObjective(context);
};
