import type { HuffmanSpecification } from './huffman-specifications.ts';

const SYMBOLS = 256;

export interface HuffmanCode {
  readonly codes: Uint16Array;
  readonly lengths: Uint8Array;
}

export function buildHuffmanCode({ codesPerLength, symbols }: HuffmanSpecification): HuffmanCode {
  const codes = new Uint16Array(SYMBOLS);
  const lengths = new Uint8Array(SYMBOLS);
  let code = 0;
  let assigned = 0;
  codesPerLength.forEach((count, i) => {
    for (const symbol of symbols.slice(assigned, assigned + count)) {
      codes[symbol] = code;
      lengths[symbol] = i + 1;
      code++;
    }
    assigned += count;
    code <<= 1;
  });
  return { codes, lengths };
}
