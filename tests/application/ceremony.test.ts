import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { CeremonyView } from '#application/contracts/ceremony-view.ts';
import { CEREMONY_DURATION_MS } from '#application/pacing/scene-timing.ts';
import { RoomFixture } from '../support/room-fixture.ts';

const UNTIL_REOPENING_MS = CEREMONY_DURATION_MS + 30_000;

function ceremonyIn({ board }: RoomFixture): CeremonyView {
  assert.ok(board.view.stage === 'ceremony');
  return board.view.ceremony;
}

function endByDesertion(fixture: RoomFixture, leaving: readonly number[]): void {
  for (const position of leaving) fixture.players[position].send({ type: 'leave' });
  ceremonyIn(fixture);
}

test('a whole match leads to the ceremony, a new room and a new host', () => {
  const fixture = RoomFixture.withRunningMatch(4, 21);
  const [andre, beto, caio] = fixture.players;
  const finishedRoom = fixture.board.view.id;
  fixture.playUntilSomeoneWins();
  const { standings } = ceremonyIn(fixture);
  assert.equal(standings.length, 4);
  assert.ok(fixture.board.hasSeen('matchWon', ({ player }) => player === standings[0].player));
  assert.ok(standings.every(({ objective }) => objective.id));
  caio.join('Caio');
  assert.deepEqual([caio.self!.hasNextSeat, caio.self!.isHost], [true, true]);
  andre.join('André');
  assert.deepEqual([andre.self!.hasNextSeat, andre.self!.isHost], [true, false]);
  fixture.wait(UNTIL_REOPENING_MS);
  const { view } = fixture.board;
  assert.equal(view.stage, 'lobby');
  assert.notEqual(view.id, finishedRoom);
  assert.deepEqual(view.seats.map(({ name, isHost }) => [name, isHost]), [['Caio', true], ['André', false]]);
  assert.equal(beto.self, null);
  beto.join('Beto');
  caio.send({ type: 'start' });
  assert.equal(fixture.board.view.stage, 'match');
});

describe('during the ceremony', () => {
  test('reloading loses neither the old seat nor the new one', () => {
    const fixture = RoomFixture.withRunningMatch(3, 8);
    const [andre] = fixture.players;
    const seat = andre.self!.player;
    endByDesertion(fixture, [1, 2]);
    andre.join('André');
    andre.disconnect();
    const reloaded = fixture.newDevice(andre.token);
    assert.deepEqual([reloaded.self!.player, reloaded.self!.hasNextSeat, reloaded.self!.isHost], [seat, true, true]);
    fixture.wait(UNTIL_REOPENING_MS);
    assert.equal(fixture.board.view.stage, 'lobby');
    assert.equal(reloaded.self!.isHost, true);
  });

  test('a seat reclaimed from another device does not inherit the token of the old one', () => {
    const fixture = RoomFixture.withRunningMatch(4, 8);
    const [, oldDevice] = fixture.players;
    oldDevice.disconnect();
    const newDevice = fixture.newDevice();
    newDevice.send({ type: 'reclaimSeat', player: oldDevice.self!.player! });
    endByDesertion(fixture, [0, 2, 3]);
    newDevice.join('Beto');
    assert.notEqual(newDevice.token, oldDevice.token);
    fixture.wait(UNTIL_REOPENING_MS);
    assert.equal(fixture.board.view.seats.length, 1);
    assert.equal(fixture.newDevice(oldDevice.token).self, null);
    assert.equal(fixture.newDevice(newDevice.token).self!.isHost, true);
  });

  test('if nobody asks for a seat, the first to arrive at the new room is the host', () => {
    const fixture = RoomFixture.withRunningMatch(3, 8);
    const [andre, beto] = fixture.players;
    endByDesertion(fixture, [1, 2]);
    fixture.wait(UNTIL_REOPENING_MS);
    assert.deepEqual(fixture.board.view.seats, []);
    beto.join('Beto');
    andre.join('André');
    assert.deepEqual([beto.self!.isHost, andre.self!.isHost], [true, false]);
  });
});
