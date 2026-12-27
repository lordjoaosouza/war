import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TERRITORY_IDS } from '#domain/board/territories.ts';
import { bestTradableSet, isTradableSet } from '#domain/cards/card-set.ts';
import { CARD_SYMBOLS, DECK } from '#domain/cards/card.ts';
import { tradeValue } from '#domain/cards/trade-value.ts';
import { cardsWith } from '../support/cards.ts';

const [triangles, circles, squares] = CARD_SYMBOLS.map(cardsWith);

test('the deck has one card per territory, evenly split among the symbols, and two jokers', () => {
  assert.equal(DECK.length, 44);
  for (const territory of TERRITORY_IDS) assert.ok(DECK.some((card) => card.territory === territory));
  for (const symbol of CARD_SYMBOLS) assert.equal(cardsWith(symbol).length, 14);
  assert.deepEqual(DECK.filter((card) => card.symbol === 'joker').map(({ id }) => id), ['joker1', 'joker2']);
});

test('three equal or three different symbols make a set, and jokers replace any symbol', () => {
  assert.ok(isTradableSet(triangles.slice(0, 3)));
  assert.ok(isTradableSet([triangles[0], circles[0], squares[0]]));
  assert.ok(isTradableSet([triangles[0], triangles[1], 'joker1']));
  assert.ok(isTradableSet([triangles[0], circles[1], 'joker1']));
  assert.ok(isTradableSet([triangles[0], 'joker1', 'joker2']));
});

test('two equal symbols and a different one, repeated cards and pairs are not sets', () => {
  assert.ok(!isTradableSet([triangles[0], triangles[1], circles[0]]));
  assert.ok(!isTradableSet([triangles[0], triangles[0], triangles[1]]));
  assert.ok(!isTradableSet(triangles.slice(0, 2)));
});

test('the best set favors own territories and spares the jokers', () => {
  const hand = [squares[0], squares[1], squares[2], squares[3], 'joker1'] as const;
  const setWithOwnTerritory = bestTradableSet(hand, (territory) => territory === squares[3]);
  assert.deepEqual(setWithOwnTerritory, [squares[0], squares[1], squares[3]]);
  assert.equal(bestTradableSet([triangles[0], triangles[1], circles[0]], () => true), null);
});

test('trades are worth 4, 6, 8, 10, 12 and 15 armies, then 5 more each time', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map(tradeValue), [4, 6, 8, 10, 12, 15, 20, 25, 30]);
});
