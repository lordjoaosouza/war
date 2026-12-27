import type { MountainRange } from './mountain-range.ts';

export const MALAY_ARCHIPELAGO_RANGES: Readonly<Record<string, MountainRange>> = {
  barisan: { height: 3900, width: 0.7, path: [[95.8, 5], [98.4, 2.4], [100.2, -0.6], [102, -3], [104.2, -5]] },
  java: { height: 3700, width: 0.5, path: [[106.4, -6.8], [109.2, -7.2], [112, -7.8], [114.6, -8.2]] },
  lesserSundas: { height: 3600, width: 0.4, path: [[116.4, -8.5], [119.6, -8.6], [122.6, -8.6]] },
  borneo: { height: 3300, width: 1, path: [[116.6, 6], [115.8, 3.8], [114.6, 1.8], [112.4, 0.8]] },
  sulawesi: { height: 3400, width: 0.6, path: [[120, -3.2], [120.2, -1], [121.4, 0.7]] },
  luzon: { height: 2900, width: 0.5, path: [[121, 17.8], [120.8, 16], [121.2, 14.4]] },
  mindanao: { height: 2900, width: 0.6, path: [[124.6, 8.4], [126, 7]] },
  newGuinea: {
    height: 5000,
    width: 0.8,
    path: [[134, -3], [137, -4], [140, -4.8], [143.4, -5.8], [146.4, -7.4], [148.6, -9.4]],
  },
  bismarckArchipelago: { height: 2300, width: 0.4, path: [[149, -5.8], [151.6, -5]] },
};
