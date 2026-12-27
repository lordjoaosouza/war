import type { TerritoryId } from '#domain/board/territories.ts';
import { distanceField } from '../../imaging/distance-field.ts';
import { fractalNoise } from '../../imaging/noise/fractal-noise.ts';
import type { Coordinates } from '../fields/coordinates.ts';
import type { Degrees } from '../geography/units.ts';
import { ownerIndex, SEA, type TerritoryMap } from './territory-map.ts';

interface ThinIsland {
  readonly territory: TerritoryId;
  readonly growth: number;
}

const THIN_ISLANDS: readonly ThinIsland[] = [
  { territory: 'japan', growth: 1.3 },
  { territory: 'sumatra', growth: 2 },
  { territory: 'borneo', growth: 0.8 },
  { territory: 'newGuinea', growth: 0.6 },
  { territory: 'england', growth: 0.5 },
  { territory: 'iceland', growth: 0.5 },
];

const AVERAGE_GROWTH = 0.85;
const GROWTH_VARIATION = 0.7;
const HIGHEST_GROWTH = 1.6;
const DISTANCE_TO_OTHERS = 2.6;

const growthShareAt = (longitude: Degrees, latitude: Degrees): number =>
  Number.isNaN(longitude)
    ? AVERAGE_GROWTH
    : AVERAGE_GROWTH + fractalNoise(longitude * 1.1, latitude * 1.1, 9, 4) * GROWTH_VARIATION;

export function thickenIslands(map: TerritoryMap, { longitudes, latitudes }: Coordinates): void {
  const { owners, cellsPerUnit } = map;
  for (const { territory, growth } of THIN_ISLANDS) {
    const island = ownerIndex(territory);
    const toIsland = distanceField(map, (cell) => owners[cell] === island).distances;
    const toOthers = distanceField(map, (cell) => owners[cell] >= 0 && owners[cell] !== island).distances;
    owners.forEach((owner, cell) => {
      const isOutOfReach = toIsland[cell] > growth * cellsPerUnit * HIGHEST_GROWTH;
      if (owner !== SEA || isOutOfReach || toOthers[cell] < DISTANCE_TO_OTHERS * cellsPerUnit) return;
      const growthShare = growthShareAt(longitudes[cell], latitudes[cell]);
      if (toIsland[cell] < growth * cellsPerUnit * growthShare) owners[cell] = island;
    });
  }
}
