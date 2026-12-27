import type { MountainRange } from './mountain-range.ts';

export const SOUTH_AMERICAN_RANGES: Readonly<Record<string, MountainRange>> = {
  northernAndes: {
    height: 4600,
    width: 1.5,
    path: [[-73.3, 10.6], [-75.2, 6.5], [-76, 3.5], [-77.6, 1], [-78.6, -1.5], [-79, -4]],
  },
  easternCordillera: { height: 3600, width: 1, path: [[-76, 2], [-74, 4.6], [-72.7, 6.8], [-71, 8.7], [-69.6, 9.9]] },
  venezuelanCoastalRange: { height: 2000, width: 0.6, path: [[-69, 10.2], [-66.5, 10.4], [-63.5, 10.3]] },
  peruvianAndes: {
    height: 5900,
    width: 1.5,
    path: [[-79, -4], [-78.3, -7.5], [-77.2, -10], [-75, -12.6], [-72.4, -14.6], [-70, -16.4]],
  },
  cordilleraReal: {
    height: 6000,
    width: 1.2,
    path: [[-72.5, -13.4], [-69.5, -14.8], [-68, -16.4], [-66, -18], [-65.3, -21.5]],
  },
  dryAndes: {
    height: 6200,
    width: 1.4,
    path: [[-70, -16.4], [-68.6, -19.5], [-68, -23], [-68.8, -27], [-69.8, -30.5], [-70, -33]],
  },
  southernAndes: {
    height: 3600,
    width: 1.2,
    path: [[-70, -33], [-70.8, -36.5], [-71.4, -40], [-72.2, -44], [-73, -47.5]],
  },
  patagonianAndes: { height: 3400, width: 1.1, path: [[-73, -47.5], [-73.3, -50], [-72.4, -52.2], [-70, -54.5]] },
  pampeanRanges: { height: 2300, width: 0.8, path: [[-66.5, -28], [-64.9, -31.5]] },
  guianaHighlands: { height: 2300, width: 1.5, path: [[-67.5, 3.2], [-64, 4.4], [-61, 5.2]] },
  tumucHumac: { height: 800, width: 1.2, path: [[-58, 2.2], [-53.5, 2.4]] },
  serraDoMar: {
    height: 1700,
    width: 0.9,
    path: [[-50.5, -28.4], [-49.2, -26], [-46.5, -23.7], [-44.3, -22.4], [-42, -20.4]],
  },
  espinhacoMountains: { height: 1500, width: 0.9, path: [[-43.7, -20], [-43.2, -16.5], [-41.6, -13], [-41, -10.8]] },
  serraDaMesa: { height: 1100, width: 1.3, path: [[-49, -15], [-47, -12.5]] },
};
