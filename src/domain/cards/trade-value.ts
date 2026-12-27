export const HAND_LIMIT = 5;
export const ARMIES_PER_OWNED_CARD = 2;

const FIRST_TRADE_VALUES = [4, 6, 8, 10, 12, 15];
const LATER_TRADE_INCREMENT = 5;

export function tradeValue(tradeNumber: number): number {
  const beyondTable = tradeNumber - FIRST_TRADE_VALUES.length;
  if (beyondTable <= 0) return FIRST_TRADE_VALUES[tradeNumber - 1];
  return FIRST_TRADE_VALUES.at(-1)! + beyondTable * LATER_TRADE_INCREMENT;
}
