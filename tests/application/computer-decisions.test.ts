import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { forecastBattle } from '#application/computer/battle-forecast.ts';
import { ComputerPlayer } from '#application/computer/computer-player.ts';
import { TEMPERAMENTS } from '#application/computer/temperament.ts';
import { matchView } from '#application/views/match-view.ts';
import { secretView } from '#application/views/secret-view.ts';
import { territoriesOf } from '#domain/board/territories.ts';
import type { Match } from '#domain/match/match.ts';
import type { Order } from '#domain/match/orders/order.ts';
import { everyoneIsHere } from '../support/attendance.ts';
import { andre, andresSecondTurn, beto, caio, playerOf } from '../support/match-scenario.ts';
import { seededChance } from '../support/seeded-random.ts';

const andresOrder = (match: Match, computer = new ComputerPlayer(TEMPERAMENTS.hard, seededChance(1))): Order =>
  computer.chooseOrder(matchView(match, everyoneIsHere), andre, secretView(match, playerOf(match, andre)));

const roundedOdds = (attackers: number, defenders: number): number =>
  Math.round(forecastBattle(attackers, defenders).victory * 1000) / 10;

describe('the forecast of a battle fought to the end', () => {
  test('knows the exact odds', () => {
    assert.deepEqual(
      [roundedOdds(1, 1), roundedOdds(3, 1), roundedOdds(3, 3), roundedOdds(10, 10)],
      [41.7, 91.6, 32.8, 19],
    );
  });

  test('covers any number of armies', () => {
    assert.equal(forecastBattle(5, 0).victory, 1);
    assert.equal(forecastBattle(0, 5).victory, 0);
    assert.ok(forecastBattle(900, 300).victory > 0.9);
    assert.ok(forecastBattle(300, 900).victory < 0.1);
    assert.ok(forecastBattle(900, 899).attackersLeft < 900);
  });
});

describe('a computer', () => {
  test('attacks the weakest neighbor with every die it can', () => {
    const match = andresSecondTurn({ brazil: [andre, 9], algeria: [beto, 1], peru: [beto, 8], argentina: [beto, 8] });
    assert.deepEqual(andresOrder(match), { type: 'attack', from: 'brazil', to: 'algeria', dice: 3 });
  });

  test('does not throw armies against a wall', () => {
    const match = andresSecondTurn({ madagascar: [andre, 2], sudan: [beto, 30], southAfrica: [beto, 30] });
    assert.deepEqual(andresOrder(match), { type: 'finishAttack' });
  });

  test('takes the territory that wins the match, whatever the risk', () => {
    const africa = Object.fromEntries(territoriesOf('africa').map((id) => [id, [andre, 1] as const]));
    const asia = Object.fromEntries(territoriesOf('asia').map((id) => [id, [andre, 1] as const]));
    const lastBattle = { egypt: [andre, 4], middleEast: [beto, 5], iceland: [caio, 1] } as const;
    const match = andresSecondTurn({ ...africa, ...asia, ...lastBattle });
    playerOf(match, andre).objective = 'asia-africa';
    assert.deepEqual(andresOrder(match), { type: 'attack', from: 'egypt', to: 'middleEast', dice: 3 });
  });

  test('trades a set of cards as soon as it has one', () => {
    const toPlace = { phase: 'reinforcement', pool: { free: 3, byContinent: {} } } as const;
    const match = andresSecondTurn({ brazil: [andre, 3] }, toPlace);
    assert.equal(andresOrder(match).type, 'placeArmies');
    playerOf(match, andre).hand = ['joker1', 'joker2', 'alaska'];
    assert.deepEqual(andresOrder(match), { type: 'tradeCards', cards: ['joker1', 'joker2', 'alaska'] });
  });

  test('gets tired after the battles of its level', () => {
    const computer = new ComputerPlayer({ ...TEMPERAMENTS.hard, battlesPerTurn: 2 }, seededChance(1));
    const match = andresSecondTurn({ brazil: [andre, 30] });
    const orders = [1, 2, 3].map(() => andresOrder(match, computer).type);
    assert.deepEqual(orders, ['attack', 'attack', 'finishAttack']);
  });
});
