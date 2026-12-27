import type { Bitmap } from '../bitmap.ts';
import { BLOCK_SIDE, createBlock } from './block.ts';
import { MIDDLE_GRAY, nearestPixel } from './pixel-position.ts';

interface Quadrant {
  readonly x: number;
  readonly y: number;
}

export const MACROBLOCK_SIDE = BLOCK_SIDE * 2;

const QUADRANTS: readonly Quadrant[] = [
  { x: 0, y: 0 },
  { x: BLOCK_SIDE, y: 0 },
  { x: 0, y: BLOCK_SIDE },
  { x: BLOCK_SIDE, y: BLOCK_SIDE },
];

const PIXELS_PER_CHROMINANCE = 4;

export class Macroblock {
  readonly luminance: readonly Float32Array[];
  readonly blueDifference = createBlock();
  readonly redDifference = createBlock();

  constructor(bitmap: Bitmap, left: number, top: number) {
    this.luminance = QUADRANTS.map((quadrant) => this.readQuadrant(bitmap, left, top, quadrant));
  }

  private readQuadrant(bitmap: Bitmap, left: number, top: number, quadrant: Quadrant): Float32Array {
    const { samples, channels } = bitmap;
    const luminance = createBlock();
    for (let y = 0; y < BLOCK_SIDE; y++) {
      for (let x = 0; x < BLOCK_SIDE; x++) {
        const [column, row] = [quadrant.x + x, quadrant.y + y];
        const sample = nearestPixel(bitmap, left + column, top + row) * channels;
        const [red, green, blue] = [samples[sample], samples[sample + 1], samples[sample + 2]];
        luminance[y * BLOCK_SIDE + x] = 0.299 * red + 0.587 * green + 0.114 * blue - MIDDLE_GRAY;
        this.addChrominance((row >> 1) * BLOCK_SIDE + (column >> 1), red, green, blue);
      }
    }
    return luminance;
  }

  private addChrominance(cell: number, red: number, green: number, blue: number): void {
    this.blueDifference[cell] += (-0.168736 * red - 0.331264 * green + 0.5 * blue) / PIXELS_PER_CHROMINANCE;
    this.redDifference[cell] += (0.5 * red - 0.418688 * green - 0.081312 * blue) / PIXELS_PER_CHROMINANCE;
  }
}
