import { neighborsOf } from '#domain/board/adjacency.ts';
import { CONTINENT_BONUS, CONTINENT_IDS, type ContinentId } from '#domain/board/continents.ts';
import { TERRITORY_IDS, continentOf, territoriesOf, type TerritoryId } from '#domain/board/territories.ts';

export type Spot = number;

export interface ContinentArea {
  readonly bonus: number;
  readonly spots: readonly Spot[];
}

export const spotOf = (territory: TerritoryId): Spot => TERRITORY_IDS.indexOf(territory);

export const territoryAt = (spot: Spot): TerritoryId => TERRITORY_IDS[spot];

export const SPOTS: readonly Spot[] = TERRITORY_IDS.map(spotOf);

export const BORDERS: readonly (readonly Spot[])[] = TERRITORY_IDS.map((id) => neighborsOf(id).map(spotOf));

export const CONTINENT_AREAS: readonly ContinentArea[] = CONTINENT_IDS.map((id) => ({
  bonus: CONTINENT_BONUS[id],
  spots: territoriesOf(id).map(spotOf),
}));

export const isInside = (spot: Spot, continent: ContinentId): boolean => continentOf(territoryAt(spot)) === continent;
