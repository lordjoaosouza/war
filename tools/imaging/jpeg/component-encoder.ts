import type { BitWriter } from './bit-writer.ts';
import type { CodingTables } from './coding-tables.ts';
import { quantizedCoefficients } from './cosine-transform.ts';
import type { HuffmanCode } from './huffman-code.ts';

const END_OF_BLOCK = 0x00;
const LONG_RUN = 16;
const LONG_RUN_OF_ZEROS = 0xf0;

const bitLength = (value: number): number => 32 - Math.clz32(Math.abs(value));

export class ComponentEncoder {
  private readonly tables: CodingTables;
  private readonly output: BitWriter;
  private previousDc = 0;

  constructor(tables: CodingTables, output: BitWriter) {
    this.tables = tables;
    this.output = output;
  }

  encode(block: Float32Array): void {
    const coefficients = quantizedCoefficients(block, this.tables.divisors);
    this.writeDc(coefficients[0]);
    this.writeAc(coefficients);
  }

  private writeDc(dc: number): void {
    this.writeCoefficient(this.tables.dcCode, 0, dc - this.previousDc);
    this.previousDc = dc;
  }

  private writeAc(coefficients: Int32Array): void {
    const { acCode } = this.tables;
    const last = coefficients.findLastIndex((coefficient) => coefficient !== 0);
    let zeros = 0;
    for (const coefficient of coefficients.subarray(1, last + 1)) {
      if (coefficient === 0) {
        zeros++;
        continue;
      }
      while (zeros >= LONG_RUN) {
        this.writeSymbol(acCode, LONG_RUN_OF_ZEROS);
        zeros -= LONG_RUN;
      }
      this.writeCoefficient(acCode, zeros, coefficient);
      zeros = 0;
    }
    if (last < coefficients.length - 1) this.writeSymbol(acCode, END_OF_BLOCK);
  }

  private writeCoefficient(code: HuffmanCode, precedingZeros: number, coefficient: number): void {
    const length = bitLength(coefficient);
    this.writeSymbol(code, (precedingZeros << 4) | length);
    this.output.write(coefficient < 0 ? coefficient + (1 << length) - 1 : coefficient, length);
  }

  private writeSymbol(code: HuffmanCode, symbol: number): void {
    this.output.write(code.codes[symbol], code.lengths[symbol]);
  }
}
