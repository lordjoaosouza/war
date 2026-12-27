import type { TerritoryId } from '#domain/board/territories.ts';

export interface LabelPlacement {
  readonly stack: readonly [x: number, y: number];
  readonly offsetX?: number;
  readonly offsetY?: number;
  readonly size?: number;
  readonly overSea?: true;
}

export const DEFAULT_LABEL_SIZE = 7.6;
export const DEFAULT_LABEL_OFFSET_Y = 15.5;

export const LABEL_PLACEMENTS: Readonly<Record<TerritoryId, LabelPlacement>> = {
  alaska: { stack: [123, 40], offsetX: -5, offsetY: 14.5 },
  mackenzie: { stack: [218, 35.5] },
  greenland: { stack: [348, 17.5], offsetX: 26, offsetY: -21, overSea: true },
  vancouver: { stack: [163, 81], offsetX: -1 },
  ottawa: { stack: [219, 91] },
  labrador: { stack: [283, 88] },
  california: { stack: [158, 153] },
  newYork: { stack: [216, 165] },
  mexico: { stack: [169, 217], offsetX: 1.5, offsetY: 14.5, size: 6.6 },
  venezuela: { stack: [248.6, 267.7], offsetX: -0.6, offsetY: 14.4, size: 7 },
  peru: { stack: [262.7, 339.5], offsetY: 14.8 },
  brazil: { stack: [304, 322] },
  argentina: { stack: [280, 385], offsetX: -1.6, offsetY: 15, size: 6.9 },
  iceland: { stack: [391, 45], offsetX: -5, offsetY: 18.5, overSea: true },
  england: { stack: [446, 99], offsetX: -34, offsetY: 17, overSea: true },
  sweden: { stack: [505, 57], offsetX: 4, offsetY: 14.5, size: 6.6 },
  germany: { stack: [494.8, 103], offsetX: 4.4, size: 7 },
  france: { stack: [451, 128] },
  poland: { stack: [534, 118] },
  moscow: { stack: [597, 82] },
  algeria: { stack: [443, 222] },
  egypt: { stack: [549, 205] },
  sudan: { stack: [590, 252] },
  congo: { stack: [526, 284] },
  southAfrica: { stack: [552, 358] },
  madagascar: { stack: [641, 348], offsetX: 36, offsetY: 3, overSea: true },
  middleEast: { stack: [624, 188], offsetY: 18.5 },
  aral: { stack: [678, 143] },
  omsk: { stack: [688, 78] },
  dudinka: { stack: [735, 46], offsetX: 3 },
  siberia: { stack: [774, 32], offsetX: 25.5, offsetY: 2 },
  chita: { stack: [786, 78] },
  vladivostok: { stack: [856.7, 41.8], offsetX: -9, offsetY: 16, size: 7 },
  mongolia: { stack: [772, 121.7], offsetX: 4 },
  china: { stack: [793, 180] },
  japan: { stack: [878, 178], offsetX: 28, offsetY: 3, overSea: true },
  india: { stack: [731, 219] },
  vietnam: { stack: [792, 241], offsetX: 34, offsetY: 4, overSea: true },
  sumatra: { stack: [800, 302], offsetX: -22, offsetY: 16, overSea: true },
  borneo: { stack: [825, 292], offsetX: 40, offsetY: -6, overSea: true },
  newGuinea: { stack: [901, 311], offsetX: 38, offsetY: -4, overSea: true },
  australia: { stack: [890, 372] },
};
