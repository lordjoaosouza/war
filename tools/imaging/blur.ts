import { columnsOf, rowsOf, type Grid, type GridLine } from './grid.ts';

const PASSES = 3;

function averagingRadii(sigma: number): number[] {
  const twelveVariances = 12 * sigma * sigma;
  const wholeWidth = Math.floor(Math.sqrt(twelveVariances / PASSES + 1));
  const narrow = wholeWidth % 2 === 0 ? wholeWidth - 1 : wholeWidth;
  const narrowPasses = Math.round(
    (twelveVariances - PASSES * narrow * narrow - 4 * PASSES * narrow - 3 * PASSES) / (-4 * narrow - 4),
  );
  return Array.from({ length: PASSES }, (_, pass) => ((pass < narrowPasses ? narrow : narrow + 2) - 1) / 2);
}

function averageLine(source: Float32Array, target: Float32Array, line: GridLine, radius: number): void {
  const { start, stride, length } = line;
  const last = length - 1;
  const weight = 1 / (radius * 2 + 1);
  let sum = source[start] * (radius + 1);
  for (let i = 0; i < radius; i++) sum += source[start + Math.min(i, last) * stride];
  for (let i = 0; i < length; i++) {
    const entering = source[start + Math.min(last, i + radius) * stride];
    const leaving = source[start + Math.max(0, i - radius - 1) * stride];
    sum += entering - leaving;
    target[start + i * stride] = sum * weight;
  }
}

export function blur(grid: Grid, sigma: number): Grid {
  let source = Float32Array.from(grid.values);
  let target = new Float32Array(source.length);
  for (const radius of averagingRadii(sigma).filter((candidate) => candidate >= 1)) {
    for (const lines of [rowsOf(grid), columnsOf(grid)]) {
      for (const line of lines) averageLine(source, target, line, radius);
      [source, target] = [target, source];
    }
  }
  return { width: grid.width, height: grid.height, values: source };
}
