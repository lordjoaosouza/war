import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchView } from '#application/views/match-view.ts';
import { secretView } from '#application/views/secret-view.ts';
import { armiesOwnedBy } from '#domain/match/match-queries.ts';
import { createMatch } from '#domain/match/setup/create-match.ts';
import { everyoneIsHere } from '../support/attendance.ts';
import { andre, andresSecondTurn, beto, orderFrom, playerOf, seatPlayers } from '../support/match-scenario.ts';
import { seededRandom } from '../support/seeded-random.ts';

test('the public view hides hands and objectives', () => {
  const { match } = createMatch(seatPlayers(6), seededRandom(9));
  for (const player of match.players) player.hand = match.drawPile.splice(0, 2);
  const view = matchView(match, everyoneIsHere);
  const serialized = JSON.stringify(view);
  for (const player of match.players) {
    assert.ok(!serialized.includes(player.objective));
    assert.deepEqual(secretView(match, player).hand, player.hand);
  }
  assert.ok(!/objective|drawPile|discardPile|joker/.test(serialized));
  assert.equal(view.players[0].cards, 2);
});

test('the public view counts territories and armies and knows who is present', () => {
  const match = andresSecondTurn({ algeria: [andre, 5] });
  const [first, second] = matchView(match, { ...everyoneIsHere, isPresent: (id) => id !== beto }).players;
  assert.deepEqual([first.territories, first.armies, first.connected], [1, armiesOwnedBy(match, andre), true]);
  assert.deepEqual([second.territories, second.connected], [41, false]);
});

test('the secret view offers what can still be changed in the turn', () => {
  const placing = andresSecondTurn(
    { algeria: [andre, 1] },
    { phase: 'reinforcement', pool: { free: 3, byContinent: {} } },
  );
  orderFrom(placing, andre, { type: 'placeArmies', territory: 'algeria', armies: 2 });
  assert.deepEqual(secretView(placing, playerOf(placing, andre)).placedThisTurn, { algeria: 2 });
  assert.deepEqual(secretView(placing, playerOf(placing, beto)).placedThisTurn, {});
  const moving = andresSecondTurn({ algeria: [andre, 3], egypt: [andre, 1] }, { phase: 'fortification' });
  assert.deepEqual(secretView(moving, playerOf(moving, andre)).movable, { algeria: 2 });
  orderFrom(moving, andre, { type: 'moveArmies', from: 'algeria', to: 'egypt', armies: 1 });
  assert.equal(secretView(moving, playerOf(moving, andre)).canUndoMovement, true);
});
