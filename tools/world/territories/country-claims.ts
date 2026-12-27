import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import type { Degrees } from '../geography/units.ts';
import { DIVIDED_COUNTRIES } from './divided-countries.ts';
import { WHOLE_COUNTRIES } from './whole-countries.ts';

const territoryByWholeCountry = new Map<string, TerritoryId>(
  TERRITORY_IDS.flatMap((territory) =>
    (WHOLE_COUNTRIES[territory] ?? []).map((country) => [country, territory] as const),
  ),
);

export const CLAIMED_COUNTRIES: readonly string[] = [
  ...territoryByWholeCountry.keys(),
  ...Object.keys(DIVIDED_COUNTRIES),
];

export function claimantsOf(country: string, longitude: Degrees, latitude: Degrees): readonly TerritoryId[] {
  const divide = DIVIDED_COUNTRIES[country];
  return divide ? divide(longitude, latitude) : [territoryByWholeCountry.get(country)!];
}
