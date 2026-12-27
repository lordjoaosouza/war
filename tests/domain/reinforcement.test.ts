import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { TERRITORY_IDS, territoriesOf } from '#domain/board/territories.ts';
import { reinforcementIncome } from '#domain/match/reinforcement/reinforcement-income.ts';
import { totalArmies } from '#domain/match/reinforcement/reinforcement-pool.ts';
import { cardsWith } from '../support/cards.ts';
import {
  andre,
  andresSecondTurn,
  assertRefused,
  beto,
  eventOf,
  give,
  orderFrom,
  playerOf,
} from '../support/match-scenario.ts';

const placing = { phase: 'reinforcement', pool: { free: 3, byContinent: {} } } as const;

describe('income', () => {
  test('is half of the territories, rounded down, and at least 3', () => {
    const scattered = TERRITORY_IDS.filter((_, i) => i % 2 === 0);
    for (const [owned, expected] of [[1, 3], [6, 3], [7, 3], [8, 4], [11, 5], [15, 7]]) {
      const match = andresSecondTurn({});
      give(match, andre, scattered.slice(0, owned));
      assert.equal(reinforcementIncome(match, andre).free, expected, `${owned} territories`);
    }
  });

  test('a continent bonus only enters that continent', () => {
    const match = andresSecondTurn({ algeria: [andre, 1] }, { phase: 'reinforcement' });
    give(match, andre, territoriesOf('oceania'));
    match.pool = reinforcementIncome(match, andre);
    assert.deepEqual(match.pool, { free: 3, byContinent: { oceania: 2 } });
    assertRefused(match, andre, { type: 'placeArmies', territory: 'algeria', armies: 4 }, 'tooManyToPlace');
    orderFrom(match, andre, { type: 'placeArmies', territory: 'algeria', armies: 3 });
    assertRefused(match, andre, { type: 'placeArmies', territory: 'algeria', armies: 1 }, {
      code: 'onlyInContinents',
      continents: ['oceania'],
    });
    orderFrom(match, andre, { type: 'placeArmies', territory: 'newGuinea', armies: 2 });
    assert.equal(totalArmies(match.pool), 0);
    assertRefused(match, andre, { type: 'placeArmies', territory: 'algeria', armies: 1 }, 'nothingLeftToPlace');
  });
});

describe('placing', () => {
  test('armies placed this turn can be withdrawn and return to where they came from', () => {
    const match = andresSecondTurn({}, { phase: 'reinforcement', pool: { free: 3, byContinent: { oceania: 2 } } });
    give(match, andre, territoriesOf('oceania'));
    orderFrom(match, andre, { type: 'placeArmies', territory: 'newGuinea', armies: 4 });
    assert.deepEqual(match.pool, { free: 1, byContinent: {} });
    orderFrom(match, andre, { type: 'withdrawArmies', territory: 'newGuinea', armies: 3 });
    assert.deepEqual(match.pool, { free: 3, byContinent: { oceania: 1 } });
    assertRefused(match, andre, { type: 'withdrawArmies', territory: 'newGuinea', armies: 2 }, 'tooManyToWithdraw');
    assertRefused(match, andre, { type: 'withdrawArmies', territory: 'borneo', armies: 1 }, 'nothingPlacedHere');
    assert.equal(match.board.newGuinea.armies, 2);
  });

  test('is refused on foreign territory, out of turn and with an invalid amount', () => {
    const match = andresSecondTurn({ algeria: [andre, 1] }, structuredClone(placing));
    assertRefused(match, andre, { type: 'placeArmies', territory: 'egypt', armies: 1 }, {
      code: 'territoryNotYours',
      territory: 'egypt',
    });
    assertRefused(match, beto, { type: 'placeArmies', territory: 'egypt', armies: 1 }, {
      code: 'notYourTurn',
      currentPlayer: andre,
    });
    assertRefused(match, 'stranger', { type: 'finishReinforcement' }, 'notInMatch');
    for (const armies of [0, -1, 1.5, Number.NaN])
      assertRefused(match, andre, { type: 'placeArmies', territory: 'algeria', armies }, 'tooManyToPlace');
  });
});

describe('card trades', () => {
  test('the value counts every trade in the match, and cards of own territories bring 2 armies to them', () => {
    const [first, second, third] = cardsWith('square');
    const holdings = { [first]: [andre, 1], [second]: [andre, 4] } as const;
    const match = andresSecondTurn(holdings, { ...structuredClone(placing), tradesMade: 2 });
    playerOf(match, andre).hand = [first, second, third];
    const events = orderFrom(match, andre, { type: 'tradeCards', cards: [first, second, third] });
    assert.equal(match.pool.free, 3 + 8);
    assert.deepEqual([first, second, third].map((id) => match.board[id].armies), [3, 6, 1]);
    assert.deepEqual(playerOf(match, andre).hand, []);
    assert.deepEqual(eventOf(events, 'cardsTraded').reinforced, [first, second]);
  });

  test('five cards force a trade before anything else', () => {
    const match = andresSecondTurn({ algeria: [andre, 1] }, structuredClone(placing));
    const hand = [...cardsWith('square').slice(0, 3), ...cardsWith('circle').slice(0, 2)];
    playerOf(match, andre).hand = hand;
    assertRefused(match, andre, { type: 'placeArmies', territory: 'algeria', armies: 1 }, 'tradeBeforePlacing');
    assertRefused(match, andre, { type: 'finishReinforcement' }, 'tradeRequired');
    orderFrom(match, andre, { type: 'tradeCards', cards: hand.slice(0, 3) });
    orderFrom(match, andre, { type: 'placeArmies', territory: 'algeria', armies: 1 });
  });

  test('refuses invalid sets, cards from outside the hand and trades after the reinforcement', () => {
    const match = andresSecondTurn({ algeria: [andre, 1] }, { phase: 'reinforcement' });
    const hand = [...cardsWith('square').slice(0, 2), cardsWith('circle')[0]];
    playerOf(match, andre).hand = hand;
    assertRefused(match, andre, { type: 'tradeCards', cards: hand }, 'invalidSet');
    assertRefused(match, andre, { type: 'tradeCards', cards: cardsWith('square').slice(0, 3) }, 'cardsNotInHand');
    match.phase = 'attack';
    assertRefused(match, andre, { type: 'tradeCards', cards: hand }, 'timeToAttack');
  });
});
