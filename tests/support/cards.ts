import type { TerritoryId } from '#domain/board/territories.ts';
import { DECK, type CardId, type CardSymbol } from '#domain/cards/card.ts';

export const cardsWith = (symbol: CardSymbol): TerritoryId[] =>
  DECK.flatMap((card) => (card.symbol === symbol ? [card.territory] : []));

export const cardsFromDeck = (start: number, count: number): CardId[] =>
  DECK.slice(start, start + count).map(({ id }) => id);
