import type { TerritoryId } from '#domain/board/territories.ts';
import { toRadians } from '../../imaging/angles.ts';
import { fractalNoise } from '../../imaging/noise/fractal-noise.ts';
import { valueNoise } from '../../imaging/noise/value-noise.ts';
import type { Degrees } from '../geography/units.ts';
import { longitudeScale } from '../projection/longitude-scale.ts';
import { TERRITORY_SEEDS } from './territory-seeds.ts';

interface Direction {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

interface MeanderSeeds {
  readonly bends: number;
  readonly curls: number;
  readonly jags: number;
}

const LONGITUDE_MEANDER: MeanderSeeds = { bends: 1, curls: 2, jags: 5 };
const LATITUDE_MEANDER: MeanderSeeds = { bends: 3, curls: 4, jags: 6 };
const SMALLEST_LONGITUDE_SCALE = 0.35;
const BELOW_ANY_COSINE = -2;

function directionTo(longitude: Degrees, latitude: Degrees): Direction {
  const azimuth = toRadians(longitude);
  const elevation = toRadians(latitude);
  return {
    x: Math.cos(elevation) * Math.cos(azimuth),
    y: Math.cos(elevation) * Math.sin(azimuth),
    z: Math.sin(elevation),
  };
}

const SEED_DIRECTIONS = TERRITORY_SEEDS.flatMap(({ territory, seeds }) =>
  seeds.map(([longitude, latitude]) => ({ territory, direction: directionTo(longitude, latitude) })),
);

const meander = (longitude: Degrees, latitude: Degrees, { bends, curls, jags }: MeanderSeeds): Degrees =>
  valueNoise(longitude / 5.5, latitude / 5.5, bends) * 1.1 +
  valueNoise(longitude / 2.1, latitude / 2.1, curls) * 0.4 +
  fractalNoise(longitude * 1.4, latitude * 1.4, jags, 4) * 0.55;

export function nearestTerritory(
  candidates: readonly TerritoryId[],
  longitude: Degrees,
  latitude: Degrees,
): TerritoryId {
  const longitudeStretch = 1 / Math.max(SMALLEST_LONGITUDE_SCALE, longitudeScale(latitude));
  const { x, y, z } = directionTo(
    longitude + meander(longitude, latitude, LONGITUDE_MEANDER) * longitudeStretch,
    latitude + meander(longitude, latitude, LATITUDE_MEANDER),
  );
  let nearest = candidates[0];
  let highestCosine = BELOW_ANY_COSINE;
  for (const { territory, direction } of SEED_DIRECTIONS) {
    if (!candidates.includes(territory)) continue;
    const cosine = direction.x * x + direction.y * y + direction.z * z;
    if (cosine > highestCosine) {
      highestCosine = cosine;
      nearest = territory;
    }
  }
  return nearest;
}
