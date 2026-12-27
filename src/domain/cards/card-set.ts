import type { TerritoryId } from '../board/territories.ts';
import { cardOf, type CardId } from './card.ts';

export const CARDS_PER_SET = 3;

const JOKER_SCORE = -1;
const OWNED_TERRITORY_SCORE = 2;

export function isTradableSet(cards: readonly CardId[]): boolean {
  if (cards.length !== CARDS_PER_SET || new Set(cards).size !== CARDS_PER_SET) return false;
  const symbols = cards.map((id) => cardOf(id).symbol).filter((symbol) => symbol !== 'joker');
  const distinct = new Set(symbols).size;
  return distinct <= 1 || distinct === symbols.length;
}

function tradableSets(hand: readonly CardId[]): CardId[][] {
  return hand
    .flatMap((first, i) =>
      hand.slice(i + 1).flatMap((second, j) => hand.slice(i + j + 2).map((third) => [first, second, third])),
    )
    .filter(isTradableSet);
}

export function bestTradableSet(
  hand: readonly CardId[],
  owns: (territory: TerritoryId) => boolean,
): CardId[] | null {
  const scoreOf = (id: CardId): number => {
    const { territory } = cardOf(id);
    if (!territory) return JOKER_SCORE;
    return owns(territory) ? OWNED_TERRITORY_SCORE : 0;
  };
  let best: { cards: CardId[]; score: number } | null = null;
  for (const cards of tradableSets(hand)) {
    const score = cards.reduce((sum, id) => sum + scoreOf(id), 0);
    if (!best || score > best.score) best = { cards, score };
  }
  return best?.cards ?? null;
}
