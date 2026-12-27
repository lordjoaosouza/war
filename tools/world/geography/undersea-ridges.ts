import type { Degrees, Meters, Path } from './units.ts';

export interface UnderseaRidge {
  readonly rise: Meters;
  readonly width: Degrees;
  readonly path: Path;
}

export const RIFTED_RIDGES: Readonly<Record<string, UnderseaRidge>> = {
  midAtlantic: {
    rise: 2000,
    width: 2,
    path: [
      [-33, 59], [-30, 53], [-28.6, 46], [-29.6, 39], [-37, 33], [-44, 25], [-46.4, 17], [-40, 11], [-32, 3], [-25, -1],
      [-14, -3], [-13, -12], [-13.6, -22], [-14, -32], [-16, -42], [-10, -50], [-2, -54.6],
    ],
  },
  reykjanes: { rise: 1900, width: 1.4, path: [[-33, 59], [-27, 62], [-22.4, 63.8]] },
  mohns: { rise: 1800, width: 1.4, path: [[-16, 68], [-8, 71.6], [4, 74], [8, 79]] },
  eastPacificRise: {
    rise: 1800,
    width: 3.2,
    path: [[-108, 22], [-104, 12], [-102, 2], [-108, -8], [-113, -20], [-112, -32], [-112, -44], [-120, -54]],
  },
  galapagos: { rise: 1500, width: 1.4, path: [[-102, 2], [-92, 1.4], [-85, 1]] },
  chile: { rise: 1300, width: 1.6, path: [[-112, -36], [-98, -38], [-84, -43], [-76, -46]] },
  juanDeFuca: { rise: 1100, width: 1, path: [[-130, 50], [-127.4, 43], [-127, 40.6]] },
  centralIndian: { rise: 1900, width: 1.8, path: [[57, 14], [62, 8], [67, 1], [68, -8], [66, -17], [70, -25]] },
  southwestIndian: { rise: 1800, width: 1.7, path: [[70, -25], [60, -32], [48, -39], [34, -46], [20, -52]] },
  southeastIndian: {
    rise: 1800,
    width: 2.2,
    path: [[70, -25], [78, -36], [90, -43], [106, -49], [124, -50], [140, -51]],
  },
  carlsberg: { rise: 1700, width: 1.5, path: [[57, 14], [51, 13], [46, 12]] },
  ninetyEast: { rise: 2200, width: 1.1, path: [[89.6, 12], [88.6, 0], [88, -14], [88, -30]] },
  walvis: { rise: 2600, width: 1, path: [[9, -19], [3, -25], [-4, -31], [-11, -36]] },
};

export const UNRIFTED_RIDGES: Readonly<Record<string, UnderseaRidge>> = {
  rioGrandeRise: { rise: 2800, width: 1.5, path: [[-35, -31]] },
  hawaiianRidge: { rise: 3400, width: 0.8, path: [[-155, 19.8], [-160, 22], [-168, 25.6]] },
  emperorSeamounts: { rise: 3000, width: 0.8, path: [[172, 34], [170, 42], [168, 50]] },
  mendocinoFractureZone: { rise: 900, width: 0.5, path: [[-125, 40.4], [-145, 41]] },
  murrayFractureZone: { rise: 900, width: 0.5, path: [[-121, 33.4], [-145, 29.6]] },
  clarionFractureZone: { rise: 900, width: 0.6, path: [[-112, 18.4], [-145, 15]] },
  clippertonFractureZone: { rise: 900, width: 0.6, path: [[-108, 10], [-145, 4.4]] },
  nazcaRidge: { rise: 2000, width: 1, path: [[-76.4, -16], [-84, -22]] },
  salaYGomezRidge: { rise: 1800, width: 0.9, path: [[-84, -25], [-100, -26.6]] },
  cocosRidge: { rise: 1700, width: 0.8, path: [[-84.6, 8], [-90, 2]] },
  kerguelenPlateau: { rise: 3000, width: 2.4, path: [[70, -49], [78, -54]] },
  mozambiqueRidge: { rise: 2300, width: 1.2, path: [[35.6, -27], [36, -33]] },
  madagascarPlateau: { rise: 2400, width: 1.4, path: [[45.6, -28], [45, -34]] },
  lordHoweRise: { rise: 2600, width: 1.7, path: [[160, -24], [162, -32], [166, -38]] },
  norfolkRidge: { rise: 2400, width: 1, path: [[167.6, -24], [168, -32]] },
  ontongJavaPlateau: { rise: 2200, width: 3.4, path: [[158, -2]] },
  izuAndMarianasArc: { rise: 2900, width: 0.9, path: [[140, 33], [142, 26], [145.4, 19], [144.6, 13.6]] },
  kyushuPalauRidge: { rise: 2200, width: 0.9, path: [[133, 29], [135, 20], [134, 9]] },
  ryukyuArc: { rise: 2600, width: 0.6, path: [[130, 30], [127, 26.4], [123, 24.4]] },
  kurilArc: { rise: 2900, width: 0.6, path: [[146, 43.8], [151, 47], [156.4, 50.8]] },
  aleutianArc: { rise: 3200, width: 0.7, path: [[-165, 53.6], [-170, 52.4]] },
  lomonosovRidge: { rise: 2600, width: 1.4, path: [[60, 84], [140, 82]] },
  lesserAntillesArc: { rise: 2400, width: 0.6, path: [[-61.4, 16], [-61.4, 12.6]] },
  vitoriaTrindadeRidge: { rise: 1500, width: 1.4, path: [[-32, -20], [-38, -20.6]] },
  fernandoDeNoronhaRidge: { rise: 2600, width: 0.6, path: [[-32.4, -3.9], [-36, -3.8]] },
  sierraLeoneRise: { rise: 1500, width: 1.6, path: [[-20, 5]] },
  capeVerdeRise: { rise: 2600, width: 1.8, path: [[-24, 16]] },
  canaryIslands: { rise: 2700, width: 1.2, path: [[-16, 28.4]] },
  madeira: { rise: 2400, width: 0.9, path: [[-17, 33]] },
  azoresPlateau: { rise: 1800, width: 1.8, path: [[-28, 38.4]] },
  bermudaRise: { rise: 2700, width: 0.9, path: [[-64.6, 32.4]] },
  tuamotuArchipelago: { rise: 2600, width: 1.6, path: [[-150, -17], [-142, -19]] },
};
