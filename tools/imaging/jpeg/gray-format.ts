import type { Bitmap } from '../bitmap.ts';
import { BitWriter } from './bit-writer.ts';
import { BLOCK_SIDE, createBlock } from './block.ts';
import { luminanceTables, type CodingTables } from './coding-tables.ts';
import { ComponentEncoder } from './component-encoder.ts';
import type { JpegFormat } from './jpeg-format.ts';
import { MIDDLE_GRAY, nearestPixel } from './pixel-position.ts';

function grayBlock(bitmap: Bitmap, left: number, top: number): Float32Array {
  const block = createBlock();
  for (let y = 0; y < BLOCK_SIDE; y++) {
    for (let x = 0; x < BLOCK_SIDE; x++) {
      block[y * BLOCK_SIDE + x] = bitmap.samples[nearestPixel(bitmap, left + x, top + y)] - MIDDLE_GRAY;
    }
  }
  return block;
}

function encodeScan(bitmap: Bitmap, [tables]: readonly CodingTables[]): Buffer {
  const output = new BitWriter();
  const encoder = new ComponentEncoder(tables, output);
  for (let top = 0; top < bitmap.height; top += BLOCK_SIDE) {
    for (let left = 0; left < bitmap.width; left += BLOCK_SIDE) encoder.encode(grayBlock(bitmap, left, top));
  }
  return output.finish();
}

export const GRAY_FORMAT: JpegFormat = {
  components: [{ id: 1, sampling: 0x11, tables: 0 }],
  codingTables: (quality) => [luminanceTables(quality)],
  encodeScan,
};
