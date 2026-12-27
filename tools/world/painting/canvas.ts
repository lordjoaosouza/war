import { toByte, type Bitmap } from '../../imaging/bitmap.ts';
import { COLOR_CHANNELS } from '../../imaging/color.ts';
import type { GridSize } from '../../imaging/grid.ts';

const NEUTRAL_LIGHT = 128;

export class Canvas {
  readonly color: Bitmap;
  readonly shading: Bitmap;

  constructor({ width, height }: GridSize) {
    this.color = { width, height, channels: 3, samples: new Uint8Array(width * height * COLOR_CHANNELS) };
    this.shading = { width, height, channels: 1, samples: new Uint8Array(width * height) };
  }

  paint(cell: number, color: Float32Array, light: number): void {
    for (let channel = 0; channel < COLOR_CHANNELS; channel++) {
      this.color.samples[cell * COLOR_CHANNELS + channel] = toByte(color[channel]);
    }
    this.shading.samples[cell] = toByte(light * NEUTRAL_LIGHT);
  }
}
