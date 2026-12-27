import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RoomEvent } from '#application/contracts/room-event.ts';
import { battleRevealDelay, orderHoldTime, sceneDuration, totalDuration } from '#application/pacing/scene-duration.ts';
import type { BattleFought } from '#domain/match/match-event.ts';

const battle = (changes: Partial<BattleFought> = {}): BattleFought => ({
  type: 'battleFought',
  player: 'andre',
  defender: 'beto',
  from: 'algeria',
  to: 'egypt',
  attack: [6, 5, 4],
  defense: [3, 2],
  attackLosses: 0,
  defenseLosses: 2,
  conquered: false,
  sameRouteAsBefore: false,
  ...changes,
});

const movement: RoomEvent = { type: 'armiesMoved', player: 'andre', from: 'algeria', to: 'egypt', armies: 1 };

test('a battle is revealed after every contested pair is compared, and insisting is faster', () => {
  assert.equal(battleRevealDelay(battle()), 1000 + 1500 + 420 + 2 * 340);
  assert.equal(sceneDuration(battle()) - battleRevealDelay(battle()), 420);
  assert.ok(sceneDuration(battle({ sameRouteAsBefore: true })) < sceneDuration(battle()));
});

test('only the scenes that decide something hold the next order', () => {
  assert.equal(orderHoldTime([movement, battle()]), sceneDuration(battle()));
  assert.equal(totalDuration([movement, battle()]), 1000 + sceneDuration(battle()));
  assert.equal(sceneDuration({ type: 'cardDrawn', player: 'andre' }), 0);
});
