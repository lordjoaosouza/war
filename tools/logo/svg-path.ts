import type { Ring } from '../imaging/ring.ts';

export const svgNumber = (value: number): string => String(Number(value.toFixed(2)));

export const svgPath = (rings: readonly Ring[]): string =>
  rings.map((ring) => `M${ring.map((point) => point.map(svgNumber).join(' ')).join('L')}Z`).join('');
