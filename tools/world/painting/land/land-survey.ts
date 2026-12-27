import { clamp } from '../../../imaging/interpolation.ts';
import { fractalNoise } from '../../../imaging/noise/fractal-noise.ts';
import type { Degrees } from '../../geography/units.ts';
import { longitudeScale } from '../../projection/longitude-scale.ts';
import type { Relief } from '../../relief/sculpt-relief.ts';
import { grainAt } from '../grain.ts';
import { mapClimate, type Climate } from './climate.ts';
import type { GroundCover } from './ground-painter.ts';
import { mapRiverCover, type RiverCover } from './river-cover.ts';
import { lightTerrain, steepnessAt, type LitGround, type TerrainLight } from './terrain-light.ts';
import { moistureAt, snowAt, temperatureAt } from './weather.ts';

const RIVER_SHARE = 0.6;

const variationAt = (eastward: Degrees, latitude: Degrees): number =>
  fractalNoise(eastward * 0.42, latitude * 0.42, 87, 4);

const summitExposure = (height: number, nearbyHeight: number): number => clamp((height - nearbyHeight) * 46, -4, 7);

export class LandSurvey {
  readonly terrain: TerrainLight;
  private readonly relief: Relief;
  private readonly climate: Climate;
  private readonly rivers: RiverCover;

  constructor(relief: Relief) {
    this.relief = relief;
    this.climate = mapClimate(relief.land);
    this.rivers = mapRiverCover(relief.coordinates);
    this.terrain = lightTerrain(relief.heights);
  }

  groundAt(cell: number): GroundCover & LitGround {
    const { climate, rivers, terrain } = this;
    const latitude = this.relief.coordinates.latitudes[cell];
    const eastward = this.relief.coordinates.longitudes[cell] * longitudeScale(latitude);
    const height = this.relief.heights.values[cell];
    const lake = this.relief.lakes[cell];
    const grain = grainAt(eastward, latitude);
    const variation = variationAt(eastward, latitude);
    const conditions = { latitude, height, variation };
    const steepness = steepnessAt(terrain, cell);
    const temperature = temperatureAt(conditions, climate.warming[cell]);
    const exposure = summitExposure(height, terrain.nearbyHeights[cell]);
    const snow = snowAt(conditions, temperature + variation * 3 + steepness * 2 - exposure, climate.ice[cell]);
    return {
      temperature,
      moisture: moistureAt(conditions, climate.moisture[cell], rivers.floodplains[cell]),
      height,
      steepness,
      redness: climate.redness[cell],
      snow,
      lake,
      freshWater: Math.max(lake, rivers.water[cell] * RIVER_SHARE * (1 - snow)),
      grain,
      brightness: 1 + grain * 0.055 + variation * 0.05,
    };
  }
}
