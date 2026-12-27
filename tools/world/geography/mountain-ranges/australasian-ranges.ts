import type { MountainRange } from './mountain-range.ts';

export const AUSTRALASIAN_RANGES: Readonly<Record<string, MountainRange>> = {
  greatDividingRange: {
    height: 2200,
    width: 1.2,
    path: [[145.4, -16.4], [146.6, -20], [149.6, -24], [152, -28], [151, -31.6], [149, -35], [147, -37]],
  },
  tasmania: { height: 1600, width: 0.7, path: [[146.4, -42]] },
  macdonnellRanges: { height: 1500, width: 0.7, path: [[130.6, -23.4], [135, -23.8]] },
  musgraveRanges: { height: 1400, width: 0.8, path: [[129.4, -25.8], [132.8, -26.4]] },
  pilbara: { height: 1300, width: 1.2, path: [[116.6, -22], [119.6, -22.8]] },
  kimberley: { height: 950, width: 1.5, path: [[126.4, -16.4]] },
  flindersRanges: { height: 1200, width: 0.6, path: [[138.6, -33], [139, -30.4]] },
  southernAlps: { height: 3800, width: 0.6, path: [[167.6, -45.2], [170.4, -43.6], [172.8, -42]] },
  northIsland: { height: 2700, width: 0.6, path: [[175.6, -39.2], [177.4, -38.2]] },
};
