import { CONTINENT_IDS, type ContinentId } from '#domain/board/continents.ts';
import { bestTradableSet } from '#domain/cards/card-set.ts';
import type { ReinforcementPool } from '#domain/match/match.ts';
import { armiesReservedFor } from '#domain/match/reinforcement/reinforcement-pool.ts';
import { bestOf } from '../best-of.ts';
import { isInside, spotOf, territoryAt } from '../board-map.ts';
import type { Decision } from '../situation.ts';

interface Batch {
  readonly armies: number;
  readonly continent: ContinentId | null;
}

const LARGEST_WHOLE_BATCH = 5;
const STEPS_AHEAD = 3;

function nextBatch(pool: Readonly<ReinforcementPool>): Batch {
  const continent = CONTINENT_IDS.find((id) => armiesReservedFor(pool, id) > 0);
  if (continent) return { armies: armiesReservedFor(pool, continent), continent };
  return { armies: pool.free > LARGEST_WHOLE_BATCH ? Math.ceil(pool.free / 2) : pool.free, continent: null };
}

export const decideReinforcement: Decision = ({ match, secrets, position, strategist, whim }) => {
  const cards = bestTradableSet(secrets.hand, (territory) => position.isOwn(spotOf(territory)));
  if (cards) return { type: 'tradeCards', cards };
  const { armies, continent } = nextBatch(match.pool);
  if (armies === 0) return { type: 'finishReinforcement' };
  const options = position.ownSpots.filter((spot) => continent === null || isInside(spot, continent));
  const target = bestOf(options, (spot) => {
    const reinforced = position.reinforce(spot, armies);
    const newProspects =
      strategist.prospects(reinforced, spot, STEPS_AHEAD) - strategist.prospects(position, spot, STEPS_AHEAD);
    return strategist.valueOf(reinforced) + newProspects + whim();
  });
  return { type: 'placeArmies', territory: territoryAt(target!), armies };
};
