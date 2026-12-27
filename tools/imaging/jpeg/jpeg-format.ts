import type { Bitmap } from '../bitmap.ts';
import type { CodingTables } from './coding-tables.ts';
import type { FrameComponent } from './segments.ts';

export interface JpegFormat {
  readonly components: readonly FrameComponent[];
  readonly codingTables: (quality: number) => readonly CodingTables[];
  readonly encodeScan: (bitmap: Bitmap, tables: readonly CodingTables[]) => Buffer;
}
