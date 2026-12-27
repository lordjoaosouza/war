import type { Degrees, Path } from './units.ts';

export interface IceCap {
  readonly cover: number;
  readonly width: Degrees;
  readonly path: Path;
}

export const ICE_CAPS: Readonly<Record<string, IceCap>> = {
  greenland: { cover: 1, width: 6, path: [[-36, 80], [-40, 75], [-42, 70], [-45, 65], [-46, 62]] },
  vatnajokull: { cover: 1, width: 0.7, path: [[-17.2, 64.4]] },
  hofsjokull: { cover: 0.9, width: 0.4, path: [[-19, 64.9]] },
  ellesmereIsland: { cover: 0.8, width: 2.4, path: [[-84, 80.6], [-74, 81.6], [-92, 79.4]] },
  devonIsland: { cover: 0.7, width: 1.2, path: [[-82, 75.2]] },
  baffinIsland: { cover: 0.5, width: 0.9, path: [[-70, 69.8], [-66, 67]] },
  svalbard: { cover: 0.9, width: 2, path: [[17, 79]] },
  novayaZemlya: { cover: 0.8, width: 1.2, path: [[60, 75.2], [64, 76.2]] },
  severnayaZemlya: { cover: 0.8, width: 1.6, path: [[97, 79.6]] },
  patagonia: { cover: 0.9, width: 0.5, path: [[-73.4, -47], [-73.4, -50.4]] },
};
