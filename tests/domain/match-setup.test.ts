import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TERRITORY_IDS } from '#domain/board/territories.ts';
import { currentPlayer, territoriesOwnedBy } from '#domain/match/match-queries.ts';
import { createMatch } from '#domain/match/setup/create-match.ts';
import {
  andre,
  assertRefused,
  assertViolation,
  beto,
  caio,
  davi,
  eventOf,
  orderFrom,
  seatPlayers,
} from '../support/match-scenario.ts';
import { loadedDice, seededRandom } from '../support/seeded-random.ts';

const PLAYER_COUNTS = [3, 4, 5, 6];

test('takes 3 to 6 players with distinct colors', () => {
  for (const count of PLAYER_COUNTS)
    assert.equal(createMatch(seatPlayers(count), seededRandom(count)).match.players.length, count);
  assertViolation(() => createMatch(seatPlayers(2), seededRandom(1)), { code: 'playerCount', minimum: 3, maximum: 6 });
  const repeated = [...seatPlayers(3), { id: 'other', name: 'Edu', color: 'red' as const }];
  assertViolation(() => createMatch(repeated, seededRandom(1)), 'repeatedColor');
});

test('deals the 42 territories with one army each, as evenly as possible', () => {
  for (const count of PLAYER_COUNTS) {
    const { match } = createMatch(seatPlayers(count), seededRandom(count * 11));
    assert.ok(TERRITORY_IDS.every((territory) => match.board[territory].armies === 1));
    const shares = match.players.map(({ id }) => territoriesOwnedBy(match, id).length);
    assert.equal(shares.reduce((sum, share) => sum + share), 42);
    assert.ok(Math.max(...shares) - Math.min(...shares) <= 1);
  }
});

test('the highest die deals, ties roll again, and whoever follows the last card starts', () => {
  const { match, events } = createMatch(seatPlayers(4), loadedDice(5, 5, 2, 1, 3, 6));
  const { rounds, dealer } = eventOf(events, 'dealerChosen');
  assert.equal(rounds.length, 2);
  assert.deepEqual(rounds[1].map(({ player }) => player), [andre, beto]);
  assert.equal(dealer, beto);
  const { deal } = eventOf(events, 'territoriesDealt');
  assert.equal(deal[0].player, caio);
  assert.equal(deal.at(-1)?.player, davi);
  assert.deepEqual(match.players.map(({ id }) => id), [andre, beto, caio, davi]);
});

test('objectives are never repeated and never target a color that is not playing', () => {
  for (let seed = 0; seed < 200; seed++) {
    const objectives = createMatch(seatPlayers(3), seededRandom(seed)).match.players.map(({ objective }) => objective);
    assert.equal(new Set(objectives).size, 3);
    for (const absentee of ['eliminate-blue', 'eliminate-pink', 'eliminate-black'] as const)
      assert.ok(!objectives.includes(absentee));
  }
});

test('the first round only places armies', () => {
  const random = seededRandom(3);
  const { match } = createMatch(seatPlayers(3), random);
  const first = currentPlayer(match).id;
  assert.equal(match.pool.free, 7);
  assertRefused(match, first, { type: 'finishReinforcement' }, { code: 'armiesLeftToPlace', armies: 7 });
  for (let turn = 0; turn < 3; turn++) {
    const { id } = currentPlayer(match);
    const [territory] = territoriesOwnedBy(match, id);
    orderFrom(match, id, { type: 'placeArmies', territory, armies: 7 });
    orderFrom(match, id, { type: 'finishReinforcement' });
    assert.notEqual(currentPlayer(match).id, id);
  }
  assert.equal(match.round, 2);
  assert.equal(currentPlayer(match).id, first);
});
