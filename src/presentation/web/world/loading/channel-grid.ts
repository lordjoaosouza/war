import { WORLD_FRAME } from '../geometry/world-geometry.ts';

const RGBA_CHANNELS = 4;
const ROWS_PER_READ = 128;
const BLANK = 0;

const clamp = (value: number, maximum: number): number => Math.max(0, Math.min(maximum, value));

function readFirstChannel(image: HTMLImageElement, width: number, height: number): Uint8Array {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(image, 0, 0);
  const values = new Uint8Array(width * height);
  for (let top = 0; top < height; top += ROWS_PER_READ) {
    const rows = Math.min(ROWS_PER_READ, height - top);
    const { data } = context.getImageData(0, top, width, rows);
    for (let i = 0; i < width * rows; i++) values[top * width + i] = data[i * RGBA_CHANNELS];
  }
  canvas.width = 0;
  canvas.height = 0;
  return values;
}

export class ChannelGrid {
  readonly width: number;
  readonly height: number;
  private readonly values: Uint8Array;

  constructor(image: HTMLImageElement) {
    this.width = image.naturalWidth;
    this.height = image.naturalHeight;
    this.values = readFirstChannel(image, this.width, this.height);
  }

  nearest(mapX: number, mapY: number): number {
    const column = Math.floor(((mapX - WORLD_FRAME.x) / WORLD_FRAME.width) * this.width);
    const row = Math.floor(((mapY - WORLD_FRAME.y) / WORLD_FRAME.height) * this.height);
    const isInside = column >= 0 && row >= 0 && column < this.width && row < this.height;
    return isInside ? this.values[row * this.width + column] : BLANK;
  }

  interpolated(mapX: number, mapY: number): number {
    const { values, width, height } = this;
    const x = clamp(((mapX - WORLD_FRAME.x) / WORLD_FRAME.width) * width - 0.5, width - 1.001);
    const y = clamp(((mapY - WORLD_FRAME.y) / WORLD_FRAME.height) * height - 0.5, height - 1.001);
    const column = Math.floor(x);
    const row = Math.floor(y);
    const across = x - column;
    const down = y - row;
    const corner = row * width + column;
    const upper = values[corner] * (1 - across) + values[corner + 1] * across;
    const lower = values[corner + width] * (1 - across) + values[corner + width + 1] * across;
    return upper * (1 - down) + lower * down;
  }

  flippedVertically(): Uint8Array {
    const flipped = new Uint8Array(this.values.length);
    for (let row = 0; row < this.height; row++) {
      const line = this.values.subarray(row * this.width, (row + 1) * this.width);
      flipped.set(line, (this.height - 1 - row) * this.width);
    }
    return flipped;
  }
}
