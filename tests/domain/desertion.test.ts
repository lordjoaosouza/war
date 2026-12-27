import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { TERRITORY_IDS, territoriesOf } from '#domain/board/territories.ts';
import { currentPlayer } from '#domain/match/match-queries.ts';
import { playPassiveTurn } from '#domain/match/passive-play/passive-turn.ts';
import { reinforcementIncome } from '#domain/match/reinforcement/reinforcement-income.ts';
import { desertMatch } from '#domain/match/turn/desert-match.ts';
import { cardsFromDeck } from '../support/cards.ts';
import {
  andre,
  andresSecondTurn,
  beto,
  caio,
  eventOf,
  give,
  orderFrom,
  playerOf,
  typesOf,
} from '../support/match-scenario.ts';
import { loadedDice, seededRandom } from '../support/seeded-random.ts';

const invadeEgypt = { type: 'attack', from: 'algeria', to: 'egypt' } as const;

describe('leaving the match', () => {
  test('passes the turn and leaves the armies on the map', () => {
    const match = andresSecondTurn({ algeria: [andre, 5], argentina: [caio, 1] });
    assert.deepEqual(typesOf(desertMatch(match, andre)), ['playerDeserted', 'turnStarted']);
    assert.equal(currentPlayer(match).id, beto);
    assert.equal(match.board.algeria.armies, 5);
    assert.deepEqual(desertMatch(match, andre), []);
  });

  test('gives the victory to the only one left', () => {
    const match = andresSecondTurn({ algeria: [andre, 5], argentina: [caio, 1] });
    desertMatch(match, beto);
    const victory = eventOf(desertMatch(match, caio), 'matchWon');
    assert.deepEqual(victory, { type: 'matchWon', player: andre, reason: 'walkover' });
  });

  test('in the middle of an occupation does not leave an empty territory', () => {
    const match = andresSecondTurn({ algeria: [andre, 8], argentina: [caio, 1] });
    orderFrom(match, andre, { ...invadeEgypt, dice: 3 }, loadedDice(6, 6, 6, 1));
    desertMatch(match, andre);
    assert.equal(match.board.egypt.armies, 1);
    assert.equal(currentPlayer(match).id, beto);
  });

  test('during the occupation of the last player also fills the territory', () => {
    const match = andresSecondTurn({ algeria: [andre, 8], argentina: [caio, 1] });
    desertMatch(match, beto);
    orderFrom(match, andre, { ...invadeEgypt, dice: 3 }, loadedDice(6, 6, 6, 1));
    assert.equal(match.phase, 'occupation');
    assert.deepEqual(typesOf(desertMatch(match, caio)), ['playerDeserted', 'territoryOccupied', 'matchWon']);
    assert.equal(match.board.egypt.armies, 3);
  });
});

test('with nobody else on the map the victory is by domination, whatever the objective', () => {
  const match = andresSecondTurn({ egypt: [caio, 1] });
  give(match, andre, TERRITORY_IDS.filter((territory) => territory !== 'egypt'));
  give(match, andre, ['algeria'], 9);
  playerOf(match, andre).objective = 'garrison';
  Object.assign(playerOf(match, beto), { eliminated: true, eliminatedBy: caio, eliminationOrder: 0 });
  const events = orderFrom(match, andre, { ...invadeEgypt, dice: 1 }, loadedDice(6, 1));
  assert.equal(eventOf(events, 'matchWon').reason, 'domination');
});

test('the passive turn always ends, even with 5 cards in hand', () => {
  const match = andresSecondTurn({ algeria: [andre, 5] }, { phase: 'reinforcement' });
  give(match, andre, territoriesOf('oceania'));
  match.pool = reinforcementIncome(match, andre);
  playerOf(match, andre).hand = cardsFromDeck(0, 5);
  const events = playPassiveTurn(match, seededRandom(5));
  assert.equal(currentPlayer(match).id, beto);
  assert.ok(!typesOf(events).includes('battleFought'));
});
