import { buildHuffmanCode, type HuffmanCode } from './huffman-code.ts';
import {
  CHROMINANCE_AC,
  CHROMINANCE_DC,
  LUMINANCE_AC,
  LUMINANCE_DC,
  type HuffmanSpecification,
} from './huffman-specifications.ts';
import { CHROMINANCE_QUANTIZATION, LUMINANCE_QUANTIZATION, scaleToQuality } from './quantization.ts';

export interface CodingTables {
  readonly divisors: readonly number[];
  readonly dcSpecification: HuffmanSpecification;
  readonly acSpecification: HuffmanSpecification;
  readonly dcCode: HuffmanCode;
  readonly acCode: HuffmanCode;
}

const codingTables = (
  divisors: readonly number[],
  dcSpecification: HuffmanSpecification,
  acSpecification: HuffmanSpecification,
): CodingTables => ({
  divisors,
  dcSpecification,
  acSpecification,
  dcCode: buildHuffmanCode(dcSpecification),
  acCode: buildHuffmanCode(acSpecification),
});

export const luminanceTables = (quality: number): CodingTables =>
  codingTables(scaleToQuality(LUMINANCE_QUANTIZATION, quality), LUMINANCE_DC, LUMINANCE_AC);

export const chrominanceTables = (quality: number): CodingTables =>
  codingTables(scaleToQuality(CHROMINANCE_QUANTIZATION, quality), CHROMINANCE_DC, CHROMINANCE_AC);
