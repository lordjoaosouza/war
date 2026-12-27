import { toByte, type Bitmap } from '../../imaging/bitmap.ts';
import { blur } from '../../imaging/blur.ts';
import type { Grid } from '../../imaging/grid.ts';
import { resize } from '../../imaging/resize.ts';

const SIZE = { width: 1024, height: 512 };

export function drawHeights(heights: Grid): Bitmap {
  const softened = resize(blur(heights, heights.width / 900), SIZE).values;
  const samples = new Uint8Array(softened.length);
  softened.forEach((height, i) => {
    samples[i] = toByte(height * 255);
  });
  return { ...SIZE, channels: 1, samples };
}
