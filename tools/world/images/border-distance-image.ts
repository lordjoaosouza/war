import { toByte, type Bitmap } from '../../imaging/bitmap.ts';
import { distanceField } from '../../imaging/distance-field.ts';
import { resize } from '../../imaging/resize.ts';
import type { TerritoryMap } from '../territories/territory-map.ts';

const FARTHEST_DISTANCE = 20;

function isOnBorder({ width, height, owners }: TerritoryMap, cell: number): boolean {
  const differsFromRight = cell % width < width - 1 && owners[cell + 1] !== owners[cell];
  const differsFromBelow = cell + width < width * height && owners[cell + width] !== owners[cell];
  return differsFromRight || differsFromBelow;
}

export function drawBorderDistances(map: TerritoryMap): Bitmap {
  const { width, height, cellsPerUnit } = map;
  const values = distanceField(map, (cell) => isOnBorder(map, cell)).distances;
  const size = { width: width / 2, height: height / 2 };
  const distances = resize({ width, height, values }, size).values;
  const samples = new Uint8Array(size.width * size.height);
  distances.forEach((distance, i) => {
    samples[i] = toByte(((distance / cellsPerUnit) * 255) / FARTHEST_DISTANCE);
  });
  return { ...size, channels: 1, samples };
}
