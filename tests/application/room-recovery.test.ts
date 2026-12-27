import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RoomSnapshot } from '#application/room/room-snapshot.ts';
import { RoomFixture } from '../support/room-fixture.ts';

const savedBy = ({ repository }: RoomFixture): RoomSnapshot => repository.load()!;

test('after a restart everyone returns to the same seat of the same match', () => {
  const fixture = RoomFixture.withRunningMatch(3);
  const restarted = new RoomFixture(0, 1, savedBy(fixture));
  assert.equal(restarted.board.view.stage, 'match');
  for (const device of fixture.players) {
    const returned = restarted.newDevice(device.token);
    assert.equal(returned.self!.player, device.self!.player);
    assert.deepEqual(returned.self!.secrets, device.self!.secrets);
  }
});

test('a ceremony is saved as the room that comes next', () => {
  const fixture = RoomFixture.withRunningMatch(3);
  const [andre, beto, caio] = fixture.players;
  for (const device of [beto, caio]) device.send({ type: 'leave' });
  andre.join('André');
  const restarted = new RoomFixture(0, 1, savedBy(fixture));
  assert.equal(restarted.board.view.stage, 'lobby');
  assert.equal(restarted.newDevice(andre.token).self!.isHost, true);
});

test('an old snapshot is ignored', () => {
  const snapshot = savedBy(RoomFixture.withRunningMatch(3));
  const thirteenHours = 13 * 60 * 60_000;
  const restarted = new RoomFixture(0, 1, { ...snapshot, savedAt: snapshot.savedAt - thirteenHours });
  assert.equal(restarted.board.view.stage, 'lobby');
  assert.deepEqual(restarted.board.view.seats, []);
});
