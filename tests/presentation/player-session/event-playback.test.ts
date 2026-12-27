import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';
import type { RoomEvent } from '#application/contracts/room-event.ts';
import type { StateMessage } from '#application/contracts/server-message.ts';
import { battleRevealDelay, sceneDuration } from '#application/pacing/scene-duration.ts';
import type { Match } from '#domain/match/match.ts';
import { EventPlayback } from '#presentation/web/player/session/event-playback.ts';
import { LiveScene } from '#presentation/web/player/session/live-scene.ts';
import { andre, andresSecondTurn, eventOf, orderFrom } from '../../support/match-scenario.ts';
import { snapshotFor } from '../../support/phone-fixture.ts';

const settlePromises = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

async function advance(durationMs: number): Promise<void> {
  mock.timers.tick(durationMs);
  await settlePromises();
}

beforeEach(() => mock.timers.enable({ apis: ['setTimeout'] }));
afterEach(() => mock.timers.reset());

function messageAt(match: Match, round: number, events: readonly RoomEvent[], pace = 1): StateMessage {
  const { room, self } = snapshotFor({ ...match, round });
  return { type: 'state', now: 0, room, self, events, pace, invite: null };
}

function playbackFixture(report: (event: RoomEvent) => void = () => {}) {
  const scene = new LiveScene();
  const shownRounds: number[] = [];
  const show = ({ room }: { readonly room: StateMessage['room'] }): void => {
    if (room.stage === 'match') shownRounds.push(room.match.round);
  };
  const playback = new EventPlayback({ scene, report, show, keepMatchOnScreen: show, isCeremonyOnScreen: () => false });
  return { scene, shownRounds, playback };
}

function fightBattle() {
  const match = andresSecondTurn({ brazil: [andre, 5] });
  const events = orderFrom(match, andre, { type: 'attack', from: 'brazil', to: 'algeria', dice: 2 });
  return { match, events, battle: eventOf(events, 'battleFought') };
}

test('the result of a battle appears only when the dice stop', async () => {
  const { scene, shownRounds, playback } = playbackFixture();
  const { match, events, battle } = fightBattle();
  playback.enqueue(messageAt(match, 2, events));
  await settlePromises();
  assert.equal(scene.rollingBattle.value, battle);
  await advance(battleRevealDelay(battle) - 1);
  assert.deepEqual(shownRounds, []);
  await advance(1);
  assert.equal(scene.rollingBattle.value, null);
  assert.equal(scene.lastBattle.value, battle);
  assert.deepEqual(shownRounds, [2]);
});

test('a message plays at the pace the room gives it', async () => {
  const { shownRounds, playback } = playbackFixture();
  const { match, events, battle } = fightBattle();
  playback.enqueue(messageAt(match, 2, events, 2));
  playback.enqueue(messageAt(match, 3, events));
  await advance(battleRevealDelay(battle) / 2);
  assert.deepEqual(shownRounds, [2]);
  await advance((sceneDuration(battle) - battleRevealDelay(battle)) / 2);
  await advance(battleRevealDelay(battle) - 1);
  assert.deepEqual(shownRounds, [2, 2]);
  await advance(1);
  assert.deepEqual(shownRounds, [2, 2, 3]);
});

test('messages wait for the scene before them', async () => {
  const { shownRounds, playback } = playbackFixture();
  const { match, events, battle } = fightBattle();
  playback.enqueue(messageAt(match, 2, events));
  playback.enqueue(messageAt(match, 3, []));
  await advance(battleRevealDelay(battle));
  assert.deepEqual(shownRounds, [2]);
  await advance(sceneDuration(battle));
  assert.deepEqual(shownRounds, [2, 2, 3]);
});

test('cutting a scene drops the states that were waiting', async () => {
  const { scene, shownRounds, playback } = playbackFixture();
  const { match, events, battle } = fightBattle();
  playback.enqueue(messageAt(match, 2, events));
  playback.enqueue(messageAt(match, 3, []));
  await settlePromises();
  playback.cut();
  await advance(sceneDuration(battle) * 2);
  assert.equal(scene.rollingBattle.value, null);
  assert.deepEqual(shownRounds, []);
  playback.enqueue(messageAt(match, 4, []));
  await settlePromises();
  assert.deepEqual(shownRounds, [4]);
});

test('a scene that fails does not hide the state after it', async (context) => {
  context.mock.method(console, 'error', () => {});
  const { shownRounds, playback } = playbackFixture(() => {
    throw new Error('no words for this');
  });
  const { match } = fightBattle();
  playback.enqueue(messageAt(match, 5, [{ type: 'turnStarted', player: andre, round: 5 } as RoomEvent]));
  await settlePromises();
  assert.deepEqual(shownRounds, [5]);
});
