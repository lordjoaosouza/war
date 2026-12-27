import type { Degrees, Meters, Path } from './units.ts';

export interface OceanTrench {
  readonly drop: Meters;
  readonly width: Degrees;
  readonly path: Path;
}

export const OCEAN_TRENCHES: Readonly<Record<string, OceanTrench>> = {
  peruAndChile: {
    drop: 3000,
    width: 0.7,
    path: [[-81.6, -4], [-80.4, -9], [-76.6, -15.6], [-71.8, -19.6], [-71.2, -26], [-72.6, -33], [-74.8, -40]],
  },
  middleAmerica: {
    drop: 2600,
    width: 0.6,
    path: [[-105.4, 18.6], [-99, 15.8], [-93, 13.6], [-88, 11.6], [-86.4, 9.6]],
  },
  aleutian: { drop: 3000, width: 0.8, path: [[-146, 57.6], [-154, 54.6], [-162, 52.8], [-170, 51]] },
  kurilAndJapan: {
    drop: 4200,
    width: 0.9,
    path: [[164, 52.6], [157, 48.4], [151, 44.4], [145.4, 41], [143.6, 37], [142.2, 33.6]],
  },
  izuAndMariana: { drop: 4400, width: 0.9, path: [[142.4, 32], [143.6, 26], [147.6, 20], [146.4, 13.6], [142, 11.4]] },
  philippine: { drop: 4400, width: 0.7, path: [[127, 12.6], [127.6, 8], [129, 4]] },
  ryukyu: { drop: 2600, width: 0.6, path: [[131, 28.6], [128, 24.8], [124, 23]] },
  java: { drop: 3200, width: 0.8, path: [[94.6, 2], [99, -4.6], [104, -9], [111, -10.8], [118, -11.4]] },
  newBritain: { drop: 3600, width: 0.5, path: [[149, -6.8], [153, -6], [156, -8]] },
  newHebrides: { drop: 3000, width: 0.6, path: [[165.6, -11.6], [168, -18]] },
  tongaAndKermadec: { drop: 4600, width: 0.9, path: [[186, -17], [184.6, -24], [181, -32], [178.6, -37]] },
  puertoRico: { drop: 3300, width: 0.6, path: [[-68.6, 19.8], [-63, 19.4]] },
  cayman: { drop: 2400, width: 0.4, path: [[-82, 18.4], [-76, 19.4]] },
};
