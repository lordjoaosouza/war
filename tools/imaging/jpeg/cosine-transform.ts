import { BLOCK_CELLS, BLOCK_SIDE, createBlock, zigzagPosition } from './block.ts';

const FLAT_WAVE_SCALE = Math.SQRT1_2 / 2;
const WAVE_SCALE = 0.5;

const COSINES = Float32Array.from({ length: BLOCK_CELLS }, (_, i) => {
  const frequency = Math.floor(i / BLOCK_SIDE);
  const position = i % BLOCK_SIDE;
  const scale = frequency === 0 ? FLAT_WAVE_SCALE : WAVE_SCALE;
  return scale * Math.cos(((2 * position + 1) * frequency * Math.PI) / 16);
});

function transformRows(block: Float32Array): Float32Array {
  const transformed = createBlock();
  for (let y = 0; y < BLOCK_SIDE; y++) {
    for (let u = 0; u < BLOCK_SIDE; u++) {
      let sum = 0;
      for (let x = 0; x < BLOCK_SIDE; x++) sum += block[y * BLOCK_SIDE + x] * COSINES[u * BLOCK_SIDE + x];
      transformed[y * BLOCK_SIDE + u] = sum;
    }
  }
  return transformed;
}

export function quantizedCoefficients(block: Float32Array, divisors: readonly number[]): Int32Array {
  const rows = transformRows(block);
  const coefficients = new Int32Array(BLOCK_CELLS);
  for (let u = 0; u < BLOCK_SIDE; u++) {
    for (let v = 0; v < BLOCK_SIDE; v++) {
      const cell = v * BLOCK_SIDE + u;
      let sum = 0;
      for (let y = 0; y < BLOCK_SIDE; y++) sum += rows[y * BLOCK_SIDE + u] * COSINES[v * BLOCK_SIDE + y];
      coefficients[zigzagPosition(cell)] = Math.round(sum / divisors[cell]);
    }
  }
  return coefficients;
}
