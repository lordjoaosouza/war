import type { GridSize } from '../grid.ts';
import { inZigzagOrder } from './block.ts';
import type { CodingTables } from './coding-tables.ts';
import type { HuffmanSpecification } from './huffman-specifications.ts';

export interface FrameComponent {
  readonly id: number;
  readonly sampling: number;
  readonly tables: number;
}

const MARKER_PREFIX = 0xff;
const SAMPLE_BITS = 8;
const DC_CLASS = 0x00;
const AC_CLASS = 0x10;
const JFIF_IDENTIFIER = [...Buffer.from('JFIF\0', 'latin1')];
const JFIF_VERSION = [1, 1];
const SQUARE_PIXELS_WITHOUT_THUMBNAIL = [0, 0, 1, 0, 1, 0, 0];
const WHOLE_SPECTRUM = [0, 63, 0];

const uint16 = (value: number): number[] => [value >> 8, value & 0xff];

const segment = (marker: number, body: readonly number[]): Buffer =>
  Buffer.from([MARKER_PREFIX, marker, ...uint16(body.length + 2), ...body]);

const huffmanSegment = (classAndIndex: number, { codesPerLength, symbols }: HuffmanSpecification): Buffer =>
  segment(0xc4, [classAndIndex, ...codesPerLength, ...symbols]);

export const START_OF_IMAGE = Buffer.from([MARKER_PREFIX, 0xd8]);

export const END_OF_IMAGE = Buffer.from([MARKER_PREFIX, 0xd9]);

export const JFIF_HEADER = segment(0xe0, [
  ...JFIF_IDENTIFIER,
  ...JFIF_VERSION,
  ...SQUARE_PIXELS_WITHOUT_THUMBNAIL,
]);

export const quantizationSegment = ({ divisors }: CodingTables, index: number): Buffer =>
  segment(0xdb, [index, ...inZigzagOrder(divisors)]);

export const huffmanSegments = ({ dcSpecification, acSpecification }: CodingTables, index: number): Buffer[] => [
  huffmanSegment(DC_CLASS | index, dcSpecification),
  huffmanSegment(AC_CLASS | index, acSpecification),
];

export const frameSegment = ({ width, height }: GridSize, components: readonly FrameComponent[]): Buffer =>
  segment(0xc0, [
    SAMPLE_BITS,
    ...uint16(height),
    ...uint16(width),
    components.length,
    ...components.flatMap(({ id, sampling, tables }) => [id, sampling, tables]),
  ]);

export const scanSegment = (components: readonly FrameComponent[]): Buffer =>
  segment(0xda, [
    components.length,
    ...components.flatMap(({ id, tables }) => [id, (tables << 4) | tables]),
    ...WHOLE_SPECTRUM,
  ]);
