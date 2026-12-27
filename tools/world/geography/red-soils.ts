import type { Degrees, Path } from './units.ts';

export interface RedSoil {
  readonly redness: number;
  readonly width: Degrees;
  readonly path: Path;
}

export const RED_SOILS: Readonly<Record<string, RedSoil>> = {
  australia: { redness: 1, width: 6.4, path: [[120, -23], [128, -24], [136, -25], [141, -28]] },
  kalahari: { redness: 0.55, width: 3, path: [[20, -24.4]] },
  namib: { redness: 0.7, width: 1.4, path: [[15.4, -24.4]] },
  coloradoPlateau: { redness: 0.7, width: 2.2, path: [[-110.6, 37]] },
  emptyQuarter: { redness: 0.45, width: 2.6, path: [[49, 20]] },
  hornOfAfrica: { redness: 0.5, width: 2.2, path: [[46, 7]] },
  sahel: { redness: 0.3, width: 2.6, path: [[-6, 14], [10, 13]] },
  southernCongo: { redness: 0.25, width: 3.4, path: [[22, -12]] },
  deccan: { redness: 0.4, width: 2.4, path: [[77, 16.4]] },
};
