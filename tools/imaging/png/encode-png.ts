import { crc32, deflateSync } from 'node:zlib';
import type { Bitmap, Channels } from '../bitmap.ts';
import { cheapestFilteredRow } from './row-filter.ts';

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const BIT_DEPTH = 8;
const COLOR_TYPES: Readonly<Record<Channels, number>> = { 1: 0, 3: 2 };
const DEFAULT_METHODS = [0, 0, 0];
const SMALLEST_FILE = { level: 9 };

function uint32(value: number): Buffer {
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(value);
  return bytes;
}

function chunk(type: string, data: Uint8Array): Buffer {
  const typeAndData = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  return Buffer.concat([uint32(data.length), typeAndData, uint32(crc32(typeAndData))]);
}

const header = ({ width, height, channels }: Bitmap): Buffer =>
  Buffer.concat([uint32(width), uint32(height), Buffer.from([BIT_DEPTH, COLOR_TYPES[channels], ...DEFAULT_METHODS])]);

function filteredRows({ width, height, channels, samples }: Bitmap): Buffer {
  const stride = width * channels;
  const filtered = Buffer.alloc((stride + 1) * height);
  let rowAbove: Uint8Array = new Uint8Array(stride);
  for (let y = 0; y < height; y++) {
    const row = samples.subarray(y * stride, (y + 1) * stride);
    const { filterType, residuals } = cheapestFilteredRow(row, rowAbove, channels);
    filtered[y * (stride + 1)] = filterType;
    filtered.set(residuals, y * (stride + 1) + 1);
    rowAbove = row;
  }
  return filtered;
}

export const encodePng = (bitmap: Bitmap): Buffer =>
  Buffer.concat([
    SIGNATURE,
    chunk('IHDR', header(bitmap)),
    chunk('IDAT', deflateSync(filteredRows(bitmap), SMALLEST_FILE)),
    chunk('IEND', new Uint8Array()),
  ]);
