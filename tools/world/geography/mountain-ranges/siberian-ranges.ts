import type { MountainRange } from './mountain-range.ts';

export const SIBERIAN_RANGES: Readonly<Record<string, MountainRange>> = {
  baikal: { height: 2500, width: 1, path: [[104, 51.2], [107.4, 53], [110.4, 55.4], [113.4, 56.6]] },
  yablonoi: { height: 2000, width: 1.5, path: [[108, 50.4], [112.6, 52.4], [117, 54.6]] },
  stanovoy: { height: 2500, width: 1.5, path: [[118.6, 56.4], [124, 56], [129.6, 55.4], [134.4, 55.8]] },
  patom: { height: 1700, width: 1.7, path: [[114.6, 58.4], [118, 58.8]] },
  putorana: { height: 1900, width: 2.2, path: [[91, 69.2], [97, 68.8]] },
  anabar: { height: 900, width: 2, path: [[108, 70.4]] },
  verkhoyansk: {
    height: 2600,
    width: 1.5,
    path: [[127, 71.4], [127.6, 68.4], [130.4, 65.4], [135, 63], [139.6, 61.4]],
  },
  chersky: { height: 3200, width: 1.6, path: [[136, 69], [141.4, 67], [146.6, 64.8], [149.6, 62.8]] },
  kolyma: { height: 2000, width: 1.5, path: [[150.6, 61.6], [156, 62.8], [160.6, 64.6]] },
  chukotka: { height: 1900, width: 1.5, path: [[166, 67.6], [172.6, 67.2], [179, 67.4], [186.6, 66.4]] },
  koryak: { height: 2600, width: 1.2, path: [[165, 60.8], [170.6, 62.2], [175.6, 62.8]] },
  kamchatka: { height: 4300, width: 0.8, path: [[157.4, 52.4], [158.6, 54.4], [160.4, 56.4], [161.8, 58.4]] },
  dzhugdzhur: { height: 2000, width: 1, path: [[134.4, 55.8], [137.6, 57.6], [141.6, 59.4]] },
  sikhoteAlin: { height: 2100, width: 1.1, path: [[134.2, 44.4], [136.6, 46.8], [138.8, 49.6], [140, 52]] },
  sakhalin: { height: 1500, width: 0.4, path: [[142.6, 47.4], [143, 50.6]] },
};
