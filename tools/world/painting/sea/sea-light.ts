import { blur } from '../../../imaging/blur.ts';
import type { Grid } from '../../../imaging/grid.ts';
import { clamp, lerp, rising } from '../../../imaging/interpolation.ts';
import { FULL_WIDTH } from '../../full-width.ts';
import type { Meters } from '../../geography/units.ts';
import type { LandMask } from '../../land-mask.ts';
import { sunlitSlopes } from '../sunlight.ts';

export interface SeaLight {
  readonly fineSlopes: Float32Array;
  readonly broadSlopes: Float32Array;
}

const DRAWN_DEPTH: Meters = 5000;
const DEPTH_EXPONENT = 0.8;

const clarityOfDeepWater = rising(150, 2500);

export function lightSeaFloor(depths: Grid, land: LandMask): SeaLight {
  const scale = depths.width / FULL_WIDTH;
  const floor = {
    ...depths,
    values: depths.values.map((depth, cell) =>
      land.cells[cell] ? 0 : -Math.pow(depth / DRAWN_DEPTH, DEPTH_EXPONENT),
    ),
  };
  return {
    fineSlopes: sunlitSlopes(blur(floor, 2.4 * scale), 5.5),
    broadSlopes: sunlitSlopes(blur(floor, 9 * scale), 9),
  };
}

export function seaLightAt({ fineSlopes, broadSlopes }: SeaLight, cell: number, depth: Meters): number {
  const sunlight = fineSlopes[cell] * 0.6 + broadSlopes[cell] * 0.5;
  return 1 + clamp(sunlight * lerp(0.3, 0.8, clarityOfDeepWater(depth)), -0.3, 0.34);
}
