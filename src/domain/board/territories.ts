import { CONTINENT_IDS, type ContinentId } from './continents.ts';

const TERRITORIES_BY_CONTINENT = {
  northAmerica: [
    'alaska',
    'mackenzie',
    'greenland',
    'vancouver',
    'ottawa',
    'labrador',
    'california',
    'newYork',
    'mexico',
  ],
  southAmerica: ['venezuela', 'peru', 'brazil', 'argentina'],
  europe: ['iceland', 'england', 'sweden', 'germany', 'france', 'poland', 'moscow'],
  africa: ['algeria', 'egypt', 'sudan', 'congo', 'southAfrica', 'madagascar'],
  asia: [
    'middleEast',
    'aral',
    'omsk',
    'dudinka',
    'siberia',
    'chita',
    'vladivostok',
    'mongolia',
    'china',
    'japan',
    'india',
    'vietnam',
  ],
  oceania: ['sumatra', 'borneo', 'newGuinea', 'australia'],
} as const satisfies Record<ContinentId, readonly string[]>;

export type TerritoryId = (typeof TERRITORIES_BY_CONTINENT)[ContinentId][number];

export const territoriesOf = (continent: ContinentId): readonly TerritoryId[] => TERRITORIES_BY_CONTINENT[continent];

export const TERRITORY_IDS: readonly TerritoryId[] = CONTINENT_IDS.flatMap(territoriesOf);

const continentByTerritory = new Map<unknown, ContinentId>(
  CONTINENT_IDS.flatMap((continent) => territoriesOf(continent).map((territory) => [territory, continent] as const)),
);

export const continentOf = (territory: TerritoryId): ContinentId => continentByTerritory.get(territory)!;

export const isTerritoryId = (value: unknown): value is TerritoryId => continentByTerritory.has(value);
