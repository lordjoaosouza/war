import type { Bitmap } from '../bitmap.ts';
import { BitWriter } from './bit-writer.ts';
import { chrominanceTables, luminanceTables, type CodingTables } from './coding-tables.ts';
import { ComponentEncoder } from './component-encoder.ts';
import type { JpegFormat } from './jpeg-format.ts';
import { Macroblock, MACROBLOCK_SIDE } from './macroblock.ts';

function encodeScan(bitmap: Bitmap, [luminanceTable, chrominanceTable]: readonly CodingTables[]): Buffer {
  const output = new BitWriter();
  const luminance = new ComponentEncoder(luminanceTable, output);
  const blueDifference = new ComponentEncoder(chrominanceTable, output);
  const redDifference = new ComponentEncoder(chrominanceTable, output);
  for (let top = 0; top < bitmap.height; top += MACROBLOCK_SIDE) {
    for (let left = 0; left < bitmap.width; left += MACROBLOCK_SIDE) {
      const macroblock = new Macroblock(bitmap, left, top);
      for (const block of macroblock.luminance) luminance.encode(block);
      blueDifference.encode(macroblock.blueDifference);
      redDifference.encode(macroblock.redDifference);
    }
  }
  return output.finish();
}

export const COLOR_FORMAT: JpegFormat = {
  components: [
    { id: 1, sampling: 0x22, tables: 0 },
    { id: 2, sampling: 0x11, tables: 1 },
    { id: 3, sampling: 0x11, tables: 1 },
  ],
  codingTables: (quality) => [luminanceTables(quality), chrominanceTables(quality)],
  encodeScan,
};
