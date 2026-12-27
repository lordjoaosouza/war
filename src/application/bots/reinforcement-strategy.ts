import { CONTINENT_IDS } from '#domain/board/continents.ts';
import { continentOf, type TerritoryId } from '#domain/board/territories.ts';
import { bestTradableSet } from '#domain/cards/card-set.ts';
import type { CardId } from '#domain/cards/card.ts';
import { HAND_LIMIT } from '#domain/cards/trade-value.ts';
import type { Order } from '#domain/match/orders/order.ts';
import { armiesReservedFor } from '#domain/match/reinforcement/reinforcement-pool.ts';
import type { Battlefield } from './battlefield.ts';

const EAGERNESS_TO_TRADE = 0.7;
const SHELTERED_SCORE = -100;
const LARGEST_WHOLE_PLACEMENT = 5;

function cardsToTrade(field: Battlefield): CardId[] | null {
  const { hand } = field.secrets;
  const cards = bestTradableSet(hand, (territory) => field.isOwn(territory));
  if (!cards) return null;
  return hand.length >= HAND_LIMIT || field.chance() < EAGERNESS_TO_TRADE ? cards : null;
}

function placementScore(field: Battlefield, territory: TerritoryId): number {
  const enemies = field.enemiesAround(territory);
  if (enemies.length === 0) return SHELTERED_SCORE;
  const weakestEnemy = Math.min(...enemies.map((enemy) => field.armiesOn(enemy)));
  const strongestInterest = Math.max(...enemies.map((enemy) => field.interestIn(enemy)));
  return field.armiesOn(territory) - weakestEnemy + strongestInterest;
}

function bestPlacement(field: Battlefield, territories: readonly TerritoryId[]): TerritoryId {
  const scored = territories.map((territory) => ({ territory, score: placementScore(field, territory) }));
  return scored.reduce((best, candidate) => (candidate.score > best.score ? candidate : best)).territory;
}

export function reinforcementOrder(field: Battlefield): Order {
  const cards = cardsToTrade(field);
  if (cards) return { type: 'tradeCards', cards };
  const { pool } = field.match;
  const continent = CONTINENT_IDS.find((id) => armiesReservedFor(pool, id) > 0);
  if (continent) {
    const insideContinent = field.ownTerritories.filter((territory) => continentOf(territory) === continent);
    const armies = armiesReservedFor(pool, continent);
    return { type: 'placeArmies', territory: bestPlacement(field, insideContinent), armies };
  }
  if (pool.free === 0) return { type: 'finishReinforcement' };
  const armies = pool.free > LARGEST_WHOLE_PLACEMENT ? Math.ceil(pool.free / 2) : pool.free;
  return { type: 'placeArmies', territory: bestPlacement(field, field.ownTerritories), armies };
}
