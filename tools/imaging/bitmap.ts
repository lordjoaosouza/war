import type { GridSize } from './grid.ts';
import { clamp } from './interpolation.ts';

export type Channels = 1 | 3;

export interface Bitmap extends GridSize {
  readonly channels: Channels;
  readonly samples: Uint8Array;
}

type BlockReducer = (topLeft: number, topRight: number, bottomLeft: number, bottomRight: number) => number;

const roundedAverage: BlockReducer = (topLeft, topRight, bottomLeft, bottomRight) =>
  (topLeft + topRight + bottomLeft + bottomRight + 2) >> 2;

const firstOfBlock: BlockReducer = (topLeft) => topLeft;

function halve({ width, height, channels, samples }: Bitmap, reduce: BlockReducer): Bitmap {
  const stride = width * channels;
  const halved = new Uint8Array(samples.length / 4);
  let target = 0;
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      for (let channel = 0; channel < channels; channel++) {
        const top = y * stride + x * channels + channel;
        const bottom = top + stride;
        halved[target] = reduce(samples[top], samples[top + channels], samples[bottom], samples[bottom + channels]);
        target++;
      }
    }
  }
  return { width: width / 2, height: height / 2, channels, samples: halved };
}

export const toByte = (value: number): number => clamp(Math.round(value), 0, 255);

export const halveByAveraging = (bitmap: Bitmap): Bitmap => halve(bitmap, roundedAverage);

export const halveByPicking = (bitmap: Bitmap): Bitmap => halve(bitmap, firstOfBlock);
