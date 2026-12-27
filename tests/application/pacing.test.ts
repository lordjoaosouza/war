import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RoomEvent } from '#application/contracts/room-event.ts';
import { battleRevealDelay, orderHoldTime, sceneDuration, totalDuration } from '#application/pacing/scene-duration.ts';
import { paceEvents } from '#application/pacing/scene-pace.ts';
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
  const events = [movement, battle()];
  assert.equal(orderHoldTime({ events, pace: 1 }), sceneDuration(battle()));
  assert.equal(totalDuration({ events, pace: 1 }), 1000 + sceneDuration(battle()));
  assert.equal(sceneDuration({ type: 'cardDrawn', player: 'andre' }), 0);
});

test('a quicker pace shortens every scene alike', () => {
  const events = [movement, battle()];
  assert.equal(orderHoldTime({ events, pace: 2 }), sceneDuration(battle()) / 2);
  assert.equal(totalDuration({ events, pace: 2 }), (1000 + sceneDuration(battle())) / 2);
});

test('only what happens among computers is quicker', () => {
  const quickerWhen = (computers: readonly string[], ...events: RoomEvent[]): boolean =>
    paceEvents(events, (player) => computers.includes(player)).pace > 1;
  const elimination: RoomEvent = { type: 'playerEliminated', player: 'beto', by: 'caio', cardsInherited: 0 };
  const deal: RoomEvent = { type: 'territoriesDealt', deal: [{ territory: 'egypt', player: 'andre' }] };
  assert.ok(quickerWhen(['andre', 'beto'], battle(), movement));
  assert.ok(!quickerWhen(['andre'], battle()));
  assert.ok(!quickerWhen(['beto'], battle()));
  assert.ok(!quickerWhen(['caio'], elimination));
  assert.ok(!quickerWhen(['beto', 'caio'], elimination, movement));
  assert.ok(!quickerWhen(['beto', 'caio'], deal));
});
