import { CONTINENT_BONUS, CONTINENT_IDS } from '../../board/continents.ts';
import { ownsContinent, territoriesOwnedBy } from '../match-queries.ts';
import type { Match, PlayerId, ReinforcementPool } from '../match.ts';

const MINIMUM_ARMIES = 3;
const TERRITORIES_PER_ARMY = 2;

const armiesForTerritories = (territories: number): number =>
  Math.max(MINIMUM_ARMIES, Math.floor(territories / TERRITORIES_PER_ARMY));

export function reinforcementIncome(match: Match, player: PlayerId): ReinforcementPool {
  const conquered = CONTINENT_IDS.filter((continent) => ownsContinent(match, player, continent));
  return {
    free: armiesForTerritories(territoriesOwnedBy(match, player).length),
    byContinent: Object.fromEntries(conquered.map((continent) => [continent, CONTINENT_BONUS[continent]])),
  };
}
