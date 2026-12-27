import { blur } from '../../../imaging/blur.ts';
import type { Grid } from '../../../imaging/grid.ts';
import { clamp, lerp, rising } from '../../../imaging/interpolation.ts';
import { FULL_WIDTH } from '../../full-width.ts';
import { shadowHeights, sunlitSlopes } from '../sunlight.ts';

export interface TerrainLight {
  readonly fineSlopes: Float32Array;
  readonly mediumSlopes: Float32Array;
  readonly broadSlopes: Float32Array;
  readonly nearbyHeights: Float32Array;
  readonly widerHeights: Float32Array;
  readonly shadows: Float32Array;
}

export interface LitGround {
  readonly height: number;
  readonly snow: number;
  readonly lake: number;
  readonly grain: number;
}

const LIGHT_LIMIT = 0.62;
const SHADOW_STRENGTH = 0.22;
const OCCLUSION_STRENGTH = 0.45;

const shadowFade = rising(0, 0.05);

const withinLimit = (light: number): number => LIGHT_LIMIT * Math.tanh(light / LIGHT_LIMIT);

export function lightTerrain(heights: Grid): TerrainLight {
  const scale = heights.width / FULL_WIDTH;
  return {
    fineSlopes: sunlitSlopes(blur(heights, 0.8 * scale), 15),
    mediumSlopes: sunlitSlopes(blur(heights, 3.2 * scale), 19),
    broadSlopes: sunlitSlopes(blur(heights, 9 * scale), 24),
    nearbyHeights: blur(heights, 7 * scale).values,
    widerHeights: blur(heights, 22 * scale).values,
    shadows: shadowHeights(heights),
  };
}

export const steepnessAt = ({ fineSlopes, mediumSlopes }: TerrainLight, cell: number): number =>
  Math.abs(fineSlopes[cell]) * 0.5 + Math.abs(mediumSlopes[cell]) * 0.5;

export function landLightAt(terrain: TerrainLight, cell: number, { height, snow, lake, grain }: LitGround): number {
  const sunlight = withinLimit(
    terrain.fineSlopes[cell] * 0.42 + terrain.mediumSlopes[cell] * 0.36 + terrain.broadSlopes[cell] * 0.26,
  );
  const shadow = shadowFade(terrain.shadows[cell] - height) * SHADOW_STRENGTH;
  const occlusion =
    clamp((terrain.nearbyHeights[cell] - height) * 3.4, -0.2, 0.5) +
    clamp((terrain.widerHeights[cell] - height) * 1.5, -0.16, 0.34);
  const light = (1 + sunlight) * (1 - shadow) * (1 - occlusion * OCCLUSION_STRENGTH);
  const lightOverLakes = lerp(light, 1, lake) * (1 + grain * 0.02);
  return lerp(lightOverLakes, 0.4 + lightOverLakes * 0.56, snow * 0.8);
}
