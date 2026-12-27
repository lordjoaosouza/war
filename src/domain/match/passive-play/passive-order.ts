import { neighborsOf } from '../../board/adjacency.ts';
import { CONTINENT_IDS } from '../../board/continents.ts';
import { continentOf, type TerritoryId } from '../../board/territories.ts';
import { bestTradableSet } from '../../cards/card-set.ts';
import { HAND_LIMIT } from '../../cards/trade-value.ts';
import { currentPlayer, territoriesOwnedBy } from '../match-queries.ts';
import type { Match, Player } from '../match.ts';
import type { Order } from '../orders/order.ts';
import { armiesReservedFor, totalArmies } from '../reinforcement/reinforcement-pool.ts';

function threatTo({ board }: Match, territory: TerritoryId): number {
  const { owner, armies } = board[territory];
  const enemies = neighborsOf(territory).filter((neighbor) => board[neighbor].owner !== owner);
  return enemies.reduce((sum, enemy) => sum + board[enemy].armies, 0) - armies;
}

const mostThreatened = (match: Match, territories: readonly TerritoryId[]): TerritoryId =>
  territories.reduce((worst, territory) =>
    threatTo(match, territory) > threatTo(match, worst) ? territory : worst,
  );

function placeWhereNeeded(match: Match, { id }: Player): Order {
  const { pool } = match;
  const owned = territoriesOwnedBy(match, id);
  const continent = CONTINENT_IDS.find((candidate) => armiesReservedFor(pool, candidate) > 0);
  if (!continent) return { type: 'placeArmies', territory: mostThreatened(match, owned), armies: pool.free };
  const insideContinent = owned.filter((territory) => continentOf(territory) === continent);
  return {
    type: 'placeArmies',
    territory: mostThreatened(match, insideContinent),
    armies: armiesReservedFor(pool, continent),
  };
}

export function passiveOrder(match: Match): Order {
  const player = currentPlayer(match);
  if (match.occupation) return { type: 'occupy', armies: match.occupation.maximum };
  if (match.phase !== 'reinforcement') return { type: 'endTurn' };
  if (player.hand.length >= HAND_LIMIT) {
    const owns = (territory: TerritoryId): boolean => match.board[territory].owner === player.id;
    return { type: 'tradeCards', cards: bestTradableSet(player.hand, owns)! };
  }
  if (totalArmies(match.pool) === 0) return { type: 'finishReinforcement' };
  return placeWhereNeeded(match, player);
}
