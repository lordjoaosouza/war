import type { Degrees, Path } from './units.ts';

export interface River {
  readonly waterWidth: Degrees;
  readonly valleyWidth: Degrees;
  readonly path: Path;
}

export const RIVERS: Readonly<Record<string, River>> = {
  amazon: {
    waterWidth: 0.1,
    valleyWidth: 0.7,
    path: [[-73.2, -4.6], [-70, -4], [-66, -2.9], [-62, -3.6], [-58.4, -3], [-55, -2.3], [-52, -1.4], [-50.4, -0.4]],
  },
  madeira: { waterWidth: 0.05, valleyWidth: 0.5, path: [[-65.4, -10.6], [-63.6, -8], [-60.6, -5.2], [-58.8, -3.4]] },
  rioNegro: { waterWidth: 0.06, valleyWidth: 0.5, path: [[-67.4, 1.4], [-64.6, -0.4], [-61.4, -2], [-60, -3.2]] },
  tocantins: { waterWidth: 0.05, valleyWidth: 0.5, path: [[-48.4, -12], [-48.2, -8], [-49.4, -5], [-49.4, -2.4]] },
  saoFrancisco: {
    waterWidth: 0.05,
    valleyWidth: 0.5,
    path: [[-45, -20], [-44.6, -15.6], [-43.2, -11.4], [-40.6, -9], [-37.8, -9.6], [-36.4, -10.5]],
  },
  parana: {
    waterWidth: 0.07,
    valleyWidth: 0.6,
    path: [[-47.6, -19.6], [-51.4, -20.6], [-54.2, -25], [-57.6, -27.4], [-60.2, -30.6], [-60, -33], [-58.4, -34.2]],
  },
  paraguay: {
    waterWidth: 0.05,
    valleyWidth: 0.5,
    path: [[-57.6, -17], [-57.8, -21.6], [-57.6, -25.2], [-58.6, -27.3]],
  },
  orinoco: {
    waterWidth: 0.06,
    valleyWidth: 0.5,
    path: [[-67.6, 3.6], [-67.4, 6.4], [-64.6, 7.8], [-62, 8.8], [-60.8, 8.8]],
  },
  magdalena: { waterWidth: 0.04, valleyWidth: 0.4, path: [[-75.4, 3], [-74.6, 6.4], [-74.2, 9.4], [-74.8, 11]] },
  mississippi: {
    waterWidth: 0.07,
    valleyWidth: 0.6,
    path: [[-93.4, 46], [-91.2, 43.4], [-91, 40.6], [-90, 38.6], [-89.4, 36.6], [-91, 33.6], [-91.4, 31], [-90, 29.6]],
  },
  missouri: {
    waterWidth: 0.05,
    valleyWidth: 0.5,
    path: [[-111.4, 47.4], [-105, 48], [-101, 46.4], [-97.6, 42.8], [-95, 40], [-91.4, 38.6]],
  },
  ohio: { waterWidth: 0.04, valleyWidth: 0.4, path: [[-80.4, 40.4], [-84.6, 38.8], [-88.2, 37.2]] },
  rioGrande: {
    waterWidth: 0.03,
    valleyWidth: 0.3,
    path: [[-106.6, 35], [-106.4, 31.8], [-103, 29.2], [-99.6, 27.4], [-97.4, 26]],
  },
  colorado: {
    waterWidth: 0.03,
    valleyWidth: 0.3,
    path: [[-109.4, 38.6], [-112.4, 36.2], [-114.6, 35], [-114.7, 32.4]],
  },
  columbia: { waterWidth: 0.04, valleyWidth: 0.4, path: [[-118.2, 50], [-119.4, 47], [-121, 45.6], [-123.6, 46.2]] },
  mackenzie: {
    waterWidth: 0.06,
    valleyWidth: 0.6,
    path: [[-117, 61.6], [-123, 62.6], [-127, 65.2], [-132, 67.4], [-134.8, 69]],
  },
  yukon: {
    waterWidth: 0.05,
    valleyWidth: 0.5,
    path: [[-135.4, 61.6], [-141, 65], [-147.6, 66.2], [-155, 64.8], [-160, 62.2], [-163.6, 62.6]],
  },
  saintLawrence: {
    waterWidth: 0.08,
    valleyWidth: 0.4,
    path: [[-76.4, 44.3], [-73.6, 45.6], [-71, 46.9], [-68.4, 48.6]],
  },
  nelson: { waterWidth: 0.05, valleyWidth: 0.4, path: [[-98, 53.8], [-94.6, 56], [-92.8, 57]] },
  rhine: { waterWidth: 0.03, valleyWidth: 0.3, path: [[8.4, 47.6], [8, 49], [7, 51], [4.6, 51.9]] },
  danube: {
    waterWidth: 0.04,
    valleyWidth: 0.4,
    path: [
      [9, 48.2], [13, 48.4], [16.6, 48.1], [19, 47], [19.4, 45.2], [22.6, 44.4], [26, 43.8], [28.2, 45.2], [29.4, 45.2],
    ],
  },
  dnieper: { waterWidth: 0.04, valleyWidth: 0.4, path: [[32, 54.6], [30.6, 51.4], [33.4, 49], [35, 47.8], [33, 46.7]] },
  don: { waterWidth: 0.03, valleyWidth: 0.4, path: [[39, 53], [40, 49.8], [43.6, 48.8], [40, 47.2]] },
  volga: {
    waterWidth: 0.06,
    valleyWidth: 0.5,
    path: [[34, 56.8], [39, 57.8], [44, 56.3], [49, 55.4], [48.8, 53.2], [46, 51.4], [45.2, 48.7], [47.8, 46]],
  },
  kama: { waterWidth: 0.04, valleyWidth: 0.4, path: [[56, 58.6], [53.6, 56.2], [49.6, 55.2]] },
  ob: {
    waterWidth: 0.07,
    valleyWidth: 0.7,
    path: [[84.6, 53.4], [82.6, 56.2], [77, 60.8], [69.2, 61.2], [65.8, 64.4], [67, 66.4]],
  },
  irtysh: { waterWidth: 0.05, valleyWidth: 0.5, path: [[84, 48], [76.8, 52.4], [73.2, 55], [68.4, 58], [69, 60.9]] },
  yenisei: {
    waterWidth: 0.07,
    valleyWidth: 0.6,
    path: [[92.4, 56], [91.6, 60], [89.6, 64.4], [86.8, 67.4], [84, 70.6]],
  },
  angara: { waterWidth: 0.05, valleyWidth: 0.5, path: [[104.4, 52.4], [102, 56.6], [97.6, 58.2], [93.4, 58]] },
  lena: {
    waterWidth: 0.07,
    valleyWidth: 0.7,
    path: [
      [107.6, 54.4], [113.6, 60], [121, 60.4], [129.6, 62.2], [127, 64.6], [123.8, 67.4], [127, 70.6], [126.6, 72.4],
    ],
  },
  amur: {
    waterWidth: 0.06,
    valleyWidth: 0.6,
    path: [[118, 50], [121.4, 53.3], [127.4, 50.4], [131, 47.8], [135.2, 48.5], [138.6, 51.6], [140.6, 53]],
  },
  kolyma: { waterWidth: 0.05, valleyWidth: 0.5, path: [[151, 64], [154, 67], [160, 69]] },
  yellowRiver: {
    waterWidth: 0.04,
    valleyWidth: 0.4,
    path: [[99.8, 34.6], [102.4, 36.2], [106.2, 38], [108, 40.8], [111, 40], [110.6, 35.6], [114.6, 35], [118, 37.4]],
  },
  yangtze: {
    waterWidth: 0.06,
    valleyWidth: 0.5,
    path: [[97.4, 32.6], [100, 27], [104.4, 28.6], [108, 30.6], [111.6, 30.4], [114.4, 30.5], [117, 31], [120.4, 32]],
  },
  pearlRiver: { waterWidth: 0.04, valleyWidth: 0.4, path: [[106, 23.6], [110.4, 23.4], [113.4, 22.8]] },
  mekong: {
    waterWidth: 0.05,
    valleyWidth: 0.4,
    path: [[98, 30.4], [100.4, 22], [102.6, 18], [105, 15.6], [105.8, 12.4], [106, 10.4]],
  },
  irrawaddy: { waterWidth: 0.05, valleyWidth: 0.4, path: [[97, 25.4], [95.8, 21.6], [95, 18.6], [95, 16.2]] },
  ganges: {
    waterWidth: 0.05,
    valleyWidth: 0.6,
    path: [[78.4, 29.4], [81, 25.9], [85, 25.5], [88, 24.5], [90.4, 23.4]],
  },
  brahmaputra: { waterWidth: 0.05, valleyWidth: 0.4, path: [[95.4, 28], [91.6, 26.2], [89.8, 24.6]] },
  indus: {
    waterWidth: 0.05,
    valleyWidth: 0.5,
    path: [[73.6, 35], [72, 33.6], [70.6, 29.4], [68.2, 26.6], [67.8, 24.2]],
  },
  godavari: { waterWidth: 0.03, valleyWidth: 0.3, path: [[74.4, 19.6], [78.4, 18.8], [81.4, 16.8]] },
  euphrates: {
    waterWidth: 0.04,
    valleyWidth: 0.4,
    path: [[39, 37.6], [39.6, 35.4], [42.6, 33.6], [45.6, 31.4], [47.8, 30.5]],
  },
  tigris: { waterWidth: 0.03, valleyWidth: 0.3, path: [[43, 36.6], [44.2, 33.6], [46.4, 31.6]] },
  amuDarya: { waterWidth: 0.04, valleyWidth: 0.4, path: [[69, 37.4], [65.6, 37.6], [62, 40.2], [59.4, 43.4]] },
  syrDarya: { waterWidth: 0.03, valleyWidth: 0.4, path: [[71.4, 41], [67.8, 43], [64, 45.4], [61.4, 46]] },
  nile: {
    waterWidth: 0.06,
    valleyWidth: 0.4,
    path: [
      [32.8, 1.6], [31.4, 4.6], [30.6, 9.4], [32.5, 15.6], [33.8, 18.6], [31, 19.4], [30.6, 21.8], [32.8, 25],
      [31.2, 27.4], [31.1, 30.4],
    ],
  },
  blueNile: { waterWidth: 0.04, valleyWidth: 0.3, path: [[37.2, 11.6], [35, 11.2], [33.4, 14], [32.5, 15.6]] },
  congo: {
    waterWidth: 0.09,
    valleyWidth: 0.6,
    path: [[26.4, -9], [26.6, -4], [25, 0.8], [21.4, 2.2], [18.2, 0.8], [16.2, -2.6], [15, -4.6], [12.6, -6]],
  },
  ubangi: { waterWidth: 0.05, valleyWidth: 0.4, path: [[23, 4.6], [18.6, 4.4], [17.6, 0]] },
  niger: {
    waterWidth: 0.05,
    valleyWidth: 0.4,
    path: [[-10.6, 9.6], [-6, 13.6], [-2.6, 16.8], [0, 16.4], [2.6, 13], [4.6, 9.6], [6.7, 7.6], [6.4, 4.6]],
  },
  benue: { waterWidth: 0.04, valleyWidth: 0.4, path: [[13.4, 9.2], [9.6, 7.8], [6.8, 7.7]] },
  senegal: { waterWidth: 0.03, valleyWidth: 0.3, path: [[-11, 13.6], [-13.4, 15.8], [-16.2, 16.3]] },
  zambezi: {
    waterWidth: 0.05,
    valleyWidth: 0.4,
    path: [[23, -13.6], [23.4, -17], [27.4, -17.8], [30.4, -15.8], [33.6, -16.6], [36, -18.6]],
  },
  limpopo: { waterWidth: 0.03, valleyWidth: 0.3, path: [[27, -23.8], [30, -22.3], [33.2, -24.6]] },
  orange: { waterWidth: 0.03, valleyWidth: 0.3, path: [[28, -30.4], [24, -29.2], [20.4, -28.6], [16.6, -28.6]] },
  murray: { waterWidth: 0.03, valleyWidth: 0.4, path: [[147.6, -36], [143.4, -35], [140.4, -34.2], [139.4, -35.3]] },
  darling: { waterWidth: 0.03, valleyWidth: 0.4, path: [[149, -29], [145, -31], [142.4, -33.6], [142, -34.1]] },
};
