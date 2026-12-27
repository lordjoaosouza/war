import { COLOR_CHANNELS, mixColors } from '../../../imaging/color.ts';
import { clamp, falling, lerp, rising } from '../../../imaging/interpolation.ts';
import type { Celsius } from '../../geography/units.ts';
import type { ColorRamp } from '../color-ramp.ts';
import {
  BOREAL_BY_MOISTURE,
  FRESH_WATER,
  HIGH_ROCK,
  RED_EARTH,
  ROCK,
  SNOW,
  TEMPERATE_BY_MOISTURE,
  TROPICAL_BY_MOISTURE,
  TUNDRA_BY_MOISTURE,
} from '../palette.ts';

export interface GroundCover {
  readonly temperature: Celsius;
  readonly moisture: number;
  readonly height: number;
  readonly steepness: number;
  readonly redness: number;
  readonly snow: number;
  readonly freshWater: number;
  readonly brightness: number;
}

interface ColderBiome {
  readonly colorByMoisture: ColorRamp;
  readonly shareAt: (temperature: Celsius) => number;
}

const COLDER_BIOMES: readonly ColderBiome[] = [
  { colorByMoisture: TEMPERATE_BY_MOISTURE, shareAt: rising(22, 14) },
  { colorByMoisture: BOREAL_BY_MOISTURE, shareAt: falling(1, 7) },
  { colorByMoisture: TUNDRA_BY_MOISTURE, shareAt: falling(-10, -5) },
];

const RED_EARTH_STRENGTH = 0.72;
const LARGEST_ROCK_SHARE = 0.92;

const dryness = falling(-0.4, 0.25);
const highGround = rising(0.34, 0.62);
const steepGround = rising(0.3, 0.75);
const hillyGround = rising(0.16, 0.4);
const denseForest = rising(0.6, 1.1);
const paleRock = rising(0.4, 0.7);

export class GroundPainter {
  private readonly color = new Float32Array(COLOR_CHANNELS);
  private readonly biomeColor = new Float32Array(COLOR_CHANNELS);
  private readonly rockColor = new Float64Array(COLOR_CHANNELS);

  paint(cover: GroundCover): Float32Array {
    this.coverWithBiomes(cover);
    this.coverWith(RED_EARTH, cover.redness * dryness(cover.moisture) * RED_EARTH_STRENGTH);
    this.coverWithRock(cover);
    this.coverWith(SNOW, cover.snow);
    this.coverWithFreshWater(cover);
    return this.color;
  }

  private coverWith(color: ArrayLike<number>, share: number): void {
    mixColors(this.color, this.color, color, share);
  }

  private coverWithBiomes({ temperature, moisture }: GroundCover): void {
    TROPICAL_BY_MOISTURE(moisture, this.color);
    for (const { colorByMoisture, shareAt } of COLDER_BIOMES) {
      const share = shareAt(temperature);
      if (share === 0) return;
      colorByMoisture(moisture, this.biomeColor);
      this.coverWith(this.biomeColor, share);
    }
  }

  private coverWithRock({ height, steepness, moisture }: GroundCover): void {
    const exposed = highGround(height) * 0.75 + steepGround(steepness) * hillyGround(height) * 0.6;
    const share = clamp(exposed, 0, LARGEST_ROCK_SHARE) * (1 - 0.55 * denseForest(moisture));
    mixColors(this.rockColor, ROCK, HIGH_ROCK, paleRock(height));
    this.coverWith(this.rockColor, share);
  }

  private coverWithFreshWater({ freshWater, brightness }: GroundCover): void {
    for (let channel = 0; channel < COLOR_CHANNELS; channel++) {
      this.color[channel] = lerp(this.color[channel] * brightness, FRESH_WATER[channel], freshWater);
    }
  }
}
