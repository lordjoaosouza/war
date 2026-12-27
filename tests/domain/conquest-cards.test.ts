import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { TerritoryId } from '#domain/board/territories.ts';
import { currentPlayer } from '#domain/match/match-queries.ts';
import type { Match } from '#domain/match/match.ts';
import { cardsFromDeck } from '../support/cards.ts';
import { andre, andresSecondTurn, beto, caio, eventOf, orderFrom, playerOf } from '../support/match-scenario.ts';
import { loadedDice } from '../support/seeded-random.ts';

const conquerFromAlgeria = (match: Match, to: TerritoryId) =>
  orderFrom(match, andre, { type: 'attack', from: 'algeria', to, dice: 1 }, loadedDice(6, 1));

describe('card at the end of the turn', () => {
  test('is a single one, and only for those who conquered', () => {
    const conquering = andresSecondTurn({ algeria: [andre, 9] });
    conquerFromAlgeria(conquering, 'egypt');
    conquerFromAlgeria(conquering, 'congo');
    orderFrom(conquering, andre, { type: 'endTurn' });
    assert.equal(playerOf(conquering, andre).hand.length, 1);
    const idle = andresSecondTurn({ algeria: [andre, 9] });
    orderFrom(idle, andre, { type: 'endTurn' });
    assert.equal(playerOf(idle, andre).hand.length, 0);
  });

  test('comes from the reshuffled discards when the pile runs out', () => {
    const match = andresSecondTurn({ algeria: [andre, 9] });
    match.discardPile = match.drawPile.splice(0);
    conquerFromAlgeria(match, 'egypt');
    orderFrom(match, andre, { type: 'endTurn' });
    assert.equal(playerOf(match, andre).hand.length, 1);
    assert.deepEqual([match.drawPile.length, match.discardPile.length], [43, 0]);
  });
});

describe('elimination', () => {
  const lastStandOfCaio = (): Match => {
    const match = andresSecondTurn({ algeria: [andre, 9], egypt: [caio, 1] });
    playerOf(match, caio).hand = cardsFromDeck(0, 3);
    return match;
  };

  test('hands the cards over to whoever eliminates', () => {
    const match = lastStandOfCaio();
    const events = conquerFromAlgeria(match, 'egypt');
    assert.deepEqual(eventOf(events, 'playerEliminated'), {
      type: 'playerEliminated',
      player: caio,
      by: andre,
      cardsInherited: 3,
    });
    assert.equal(playerOf(match, andre).hand.length, 3);
    assert.equal(playerOf(match, caio).eliminatedBy, andre);
  });

  test('never leaves more than 5 cards in a hand: the excess is drawn and discarded', () => {
    const match = lastStandOfCaio();
    playerOf(match, andre).hand = cardsFromDeck(10, 4);
    conquerFromAlgeria(match, 'egypt');
    assert.equal(playerOf(match, andre).hand.length, 5);
    assert.equal(match.discardPile.length, 2);
    orderFrom(match, andre, { type: 'endTurn' });
    assert.equal(playerOf(match, andre).hand.length, 5);
  });

  test('takes the player out of the turn order', () => {
    const match = lastStandOfCaio();
    conquerFromAlgeria(match, 'egypt');
    orderFrom(match, andre, { type: 'endTurn' });
    assert.equal(currentPlayer(match).id, beto);
    match.phase = 'attack';
    orderFrom(match, beto, { type: 'endTurn' });
    assert.equal(currentPlayer(match).id, andre);
    assert.equal(match.round, 3);
  });
});
