import { distanceField } from '../../imaging/distance-field.ts';
import { CountryAtlas } from '../atlas/country-atlas.ts';
import type { Coordinates } from '../fields/coordinates.ts';
import type { Degrees } from '../geography/units.ts';
import type { LandMask } from '../land-mask.ts';
import { claimantsOf, CLAIMED_COUNTRIES } from './country-claims.ts';
import { nearestTerritory } from './nearest-territory.ts';
import { ownerIndex, SEA, type TerritoryMap } from './territory-map.ts';

const UNCLAIMED = -2;
const FARTHEST_CLAIM = 14;

const withinHalfTurn = (longitude: Degrees): Degrees => (longitude > 180 ? longitude - 360 : longitude);

function ownerAt(atlas: CountryAtlas, longitude: Degrees, latitude: Degrees): number {
  const country = atlas.countryAt(longitude, latitude);
  if (!country) return UNCLAIMED;
  const claimants = claimantsOf(country, withinHalfTurn(longitude), latitude);
  if (claimants.length === 0) return SEA;
  return ownerIndex(claimants.length === 1 ? claimants[0] : nearestTerritory(claimants, longitude, latitude));
}

function claimLeftovers(map: TerritoryMap): void {
  const { owners, cellsPerUnit } = map;
  const { distances, nearestCells } = distanceField(map, (cell) => owners[cell] >= 0);
  owners.forEach((owner, cell) => {
    if (owner !== UNCLAIMED) return;
    const isCloseToAnOwner = distances[cell] < FARTHEST_CLAIM * cellsPerUnit;
    owners[cell] = isCloseToAnOwner ? owners[nearestCells[cell]] : SEA;
  });
}

export function claimLand(land: LandMask, coordinates: Coordinates, cellsPerUnit: number): TerritoryMap {
  const { width, height, cells } = land;
  const { longitudes, latitudes } = coordinates;
  const atlas = new CountryAtlas(CLAIMED_COUNTRIES);
  const owners = new Int16Array(cells).map((isLand, cell) =>
    isLand ? ownerAt(atlas, longitudes[cell], latitudes[cell]) : SEA,
  );
  const map = { width, height, cellsPerUnit, owners };
  claimLeftovers(map);
  return map;
}
