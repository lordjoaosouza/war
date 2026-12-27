import { TERRITORY_IDS } from '#domain/board/territories.ts';
import type { TerritoryState, TerritoryStates } from '../../map/player-map.ts';
import type { MatchTable } from '../../session/match-table.ts';

export function territoryStates(table: MatchTable): TerritoryStates {
  const states = TERRITORY_IDS.map((id): [string, TerritoryState] => {
    const armies = table.armiesOn(id);
    return [id, { armies, owner: armies > 0 ? table.ownerOf(id).color : null }];
  });
  return Object.fromEntries(states) as TerritoryStates;
}
