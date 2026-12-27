import { parseColor } from '../../imaging/color.ts';
import { colorRamp } from './color-ramp.ts';

export const TROPICAL_BY_MOISTURE = colorRamp(
  [-1.5, '#e4cda3'],
  [-0.8, '#d3b787'],
  [-0.35, '#b8a570'],
  [0, '#94945c'],
  [0.35, '#6a804a'],
  [0.75, '#42663b'],
  [1.2, '#2c5133'],
);

export const TEMPERATE_BY_MOISTURE = colorRamp(
  [-1.5, '#d9c69f'],
  [-0.8, '#c0af86'],
  [-0.35, '#a6a473'],
  [0, '#879360'],
  [0.35, '#66804f'],
  [0.75, '#4a6b44'],
  [1.2, '#365839'],
);

export const BOREAL_BY_MOISTURE = colorRamp(
  [-1, '#a89e7e'],
  [-0.4, '#868866'],
  [0, '#617354'],
  [0.35, '#496348'],
  [0.8, '#385240'],
);

export const TUNDRA_BY_MOISTURE = colorRamp([-1, '#a39a8b'], [0, '#8d8c78'], [0.6, '#77806a']);

export const WARM_SEA_BY_DEPTH = colorRamp(
  [0, '#9be8d6'],
  [25, '#6fd3c8'],
  [80, '#3fb2b8'],
  [200, '#2590a6'],
  [900, '#176a8c'],
  [2200, '#104f76'],
  [3600, '#0c3d62'],
  [5000, '#092f50'],
  [7500, '#061f39'],
  [10000, '#04172c'],
);

export const COLD_SEA_BY_DEPTH = colorRamp(
  [0, '#86c0c4'],
  [25, '#5aa3b1'],
  [80, '#3d889f'],
  [200, '#2a708d'],
  [900, '#1a5a7b'],
  [2200, '#11476a'],
  [3600, '#0c3a5d'],
  [5000, '#092e4d'],
  [7500, '#061f39'],
  [10000, '#04172c'],
);

export const OPEN_OCEAN = parseColor('#0a3050');
export const ROCK = parseColor('#8d8172');
export const HIGH_ROCK = parseColor('#a79c8f');
export const RED_EARTH = parseColor('#c17a48');
export const SNOW = parseColor('#f4f8fb');
export const FRESH_WATER = parseColor('#1f6380');
