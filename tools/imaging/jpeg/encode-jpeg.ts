import type { Bitmap, Channels } from '../bitmap.ts';
import { COLOR_FORMAT } from './color-format.ts';
import { GRAY_FORMAT } from './gray-format.ts';
import type { JpegFormat } from './jpeg-format.ts';
import {
  END_OF_IMAGE,
  frameSegment,
  huffmanSegments,
  JFIF_HEADER,
  quantizationSegment,
  scanSegment,
  START_OF_IMAGE,
} from './segments.ts';

const FORMATS: Readonly<Record<Channels, JpegFormat>> = { 1: GRAY_FORMAT, 3: COLOR_FORMAT };

export function encodeJpeg(bitmap: Bitmap, quality: number): Buffer {
  const { components, codingTables, encodeScan } = FORMATS[bitmap.channels];
  const tables = codingTables(quality);
  return Buffer.concat([
    START_OF_IMAGE,
    JFIF_HEADER,
    ...tables.map(quantizationSegment),
    frameSegment(bitmap, components),
    ...tables.flatMap(huffmanSegments),
    scanSegment(components),
    encodeScan(bitmap, tables),
    END_OF_IMAGE,
  ]);
}
