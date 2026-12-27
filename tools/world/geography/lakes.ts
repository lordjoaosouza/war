import type { Degrees, Path } from './units.ts';

export interface Lake {
  readonly radius: Degrees;
  readonly path: Path;
}

export const LAKES: Readonly<Record<string, Lake>> = {
  superior: { radius: 0.62, path: [[-91.2, 46.9], [-88.6, 47.7], [-86.4, 47.4], [-85.2, 47]] },
  michigan: { radius: 0.52, path: [[-87.4, 41.9], [-87.1, 43.6], [-86.3, 45.4]] },
  huron: { radius: 0.6, path: [[-82.2, 43.6], [-82.7, 44.8], [-81.2, 45.3], [-83.6, 45.8]] },
  erie: { radius: 0.32, path: [[-83, 41.7], [-81.2, 42.1], [-79.4, 42.7]] },
  ontario: { radius: 0.32, path: [[-79.2, 43.5], [-76.8, 43.6]] },
  winnipeg: { radius: 0.36, path: [[-96.9, 50.7], [-97.4, 52], [-98.6, 53.5]] },
  greatBear: { radius: 0.62, path: [[-122.6, 66.2], [-120, 65.9], [-118.6, 66.4]] },
  greatSlave: { radius: 0.38, path: [[-116.4, 61.2], [-113.4, 61.7], [-110, 62.6]] },
  athabasca: { radius: 0.22, path: [[-110.8, 59.1], [-107, 59.3]] },
  reindeer: { radius: 0.24, path: [[-102.4, 57.4]] },
  nicaragua: { radius: 0.3, path: [[-85.6, 11.7], [-85.2, 11.4]] },
  titicaca: { radius: 0.28, path: [[-69.8, -15.6], [-69.1, -16.1]] },
  vanern: { radius: 0.34, path: [[13.2, 58.9]] },
  ladoga: { radius: 0.6, path: [[31.4, 60.6], [31.2, 61.1]] },
  onega: { radius: 0.42, path: [[35.3, 61.4], [35.6, 62]] },
  van: { radius: 0.24, path: [[42.9, 38.6]] },
  aralSea: { radius: 0.34, path: [[58.6, 45.4], [59, 44.7]] },
  balkhash: { radius: 0.24, path: [[74, 45.6], [75.4, 46.5], [78.6, 46.6]] },
  issykKul: { radius: 0.22, path: [[76.8, 42.4], [78, 42.5]] },
  baikal: { radius: 0.28, path: [[104.2, 51.6], [106.4, 52.6], [108.4, 53.8], [109.6, 55.4]] },
  qinghai: { radius: 0.28, path: [[100.2, 36.9]] },
  victoria: { radius: 1.05, path: [[32.8, -1], [33.2, -1.4]] },
  tanganyika: { radius: 0.24, path: [[29.3, -3.6], [29.6, -6], [30.9, -8.4]] },
  malawi: { radius: 0.24, path: [[34.1, -9.8], [34.5, -12], [34.9, -14]] },
  turkana: { radius: 0.18, path: [[36, 4.2], [36.2, 2.8]] },
  albert: { radius: 0.18, path: [[30.6, 1.4], [31.2, 2]] },
  chad: { radius: 0.26, path: [[14.2, 13.2]] },
};
