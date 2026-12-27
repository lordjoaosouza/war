export const COLUMN_MULTIPLIER = 374761393;
export const ROW_MULTIPLIER = 668265263;
export const SEED_MULTIPLIER = 1274126177;

const MIXING_MULTIPLIER = 1274126177;

export function scramble(bits: number): number {
  const mixed = Math.imul(bits ^ (bits >>> 13), MIXING_MULTIPLIER);
  return mixed ^ (mixed >>> 16);
}
