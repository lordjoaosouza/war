import type { Bitmap } from '../../imaging/bitmap.ts';
import { SEA, type TerritoryMap } from '../territories/territory-map.ts';

export const drawTerritoryIndex = ({ width, height, owners }: TerritoryMap): Bitmap => ({
  width,
  height,
  channels: 1,
  samples: new Uint8Array(owners.map((owner) => owner - SEA)),
});
