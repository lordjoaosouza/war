import { TERRITORY_IDS, type TerritoryId } from '../board/territories.ts';

export const CARD_SYMBOLS = ['triangle', 'circle', 'square'] as const;
export type CardSymbol = (typeof CARD_SYMBOLS)[number];

const JOKER_IDS = ['joker1', 'joker2'] as const;
export type JokerId = (typeof JOKER_IDS)[number];

export type CardId = TerritoryId | JokerId;

export type Card =
  | { readonly id: TerritoryId; readonly territory: TerritoryId; readonly symbol: CardSymbol }
  | { readonly id: JokerId; readonly territory: null; readonly symbol: 'joker' };

const SYMBOL_BY_TERRITORY: Readonly<Record<TerritoryId, CardSymbol>> = {
  alaska: 'triangle',
  mackenzie: 'circle',
  greenland: 'circle',
  vancouver: 'triangle',
  ottawa: 'circle',
  labrador: 'square',
  california: 'square',
  newYork: 'triangle',
  mexico: 'square',
  venezuela: 'triangle',
  peru: 'triangle',
  brazil: 'circle',
  argentina: 'square',
  iceland: 'triangle',
  england: 'circle',
  sweden: 'circle',
  germany: 'circle',
  france: 'square',
  poland: 'square',
  moscow: 'triangle',
  algeria: 'circle',
  egypt: 'triangle',
  sudan: 'square',
  congo: 'square',
  southAfrica: 'triangle',
  madagascar: 'circle',
  middleEast: 'square',
  aral: 'triangle',
  omsk: 'square',
  dudinka: 'circle',
  siberia: 'triangle',
  chita: 'triangle',
  vladivostok: 'circle',
  mongolia: 'circle',
  china: 'circle',
  japan: 'square',
  india: 'square',
  vietnam: 'triangle',
  sumatra: 'square',
  borneo: 'square',
  newGuinea: 'circle',
  australia: 'triangle',
};

export const DECK: readonly Card[] = [
  ...TERRITORY_IDS.map((id): Card => ({ id, territory: id, symbol: SYMBOL_BY_TERRITORY[id] })),
  ...JOKER_IDS.map((id): Card => ({ id, territory: null, symbol: 'joker' })),
];

const cardsById = new Map<unknown, Card>(DECK.map((card) => [card.id, card]));

export const cardOf = (id: CardId): Card => cardsById.get(id)!;

export const isCardId = (value: unknown): value is CardId => cardsById.has(value);
