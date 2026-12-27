import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AbsenceView } from '#application/contracts/room-view.ts';
import { ABSENCE_LIMIT_MS, REPEATED_ABSENCE_LIMIT_MS } from '#application/room/stages/absence-watch.ts';
import { RoomFixture } from '../support/room-fixture.ts';

const absenceIn = ({ board }: RoomFixture): AbsenceView | null =>
  board.view.stage === 'match' ? board.view.absence : null;

test('the turn waits for whoever dropped and goes on without them if they do not return', () => {
  const fixture = RoomFixture.withRunningMatch(3);
  const absent = fixture.currentPlayerId;
  fixture.playerInTurn.disconnect();
  fixture.wait(2000);
  assert.equal(absenceIn(fixture)?.player, absent);
  fixture.wait(ABSENCE_LIMIT_MS - 5000);
  assert.equal(fixture.currentPlayerId, absent);
  fixture.wait(6000);
  assert.notEqual(fixture.currentPlayerId, absent);
  assert.equal(absenceIn(fixture), null);
  fixture.match.currentPlayerIndex = fixture.match.players.findIndex(({ id }) => id === absent);
  fixture.match.phase = 'attack';
  fixture.wait(REPEATED_ABSENCE_LIMIT_MS + 3000);
  assert.notEqual(fixture.currentPlayerId, absent);
});

test('returning in time cancels the countdown', () => {
  const fixture = RoomFixture.withRunningMatch(3);
  const absent = fixture.playerInTurn;
  absent.disconnect();
  fixture.wait(30_000);
  assert.ok(absenceIn(fixture));
  const returned = fixture.newDevice(absent.token);
  assert.equal(absenceIn(fixture), null);
  assert.ok(returned.self!.secrets!.objective.id);
  fixture.wait(ABSENCE_LIMIT_MS);
  assert.equal(fixture.currentPlayerId, returned.self!.player);
});

test('with nobody connected the match just waits', () => {
  const fixture = RoomFixture.withRunningMatch(3);
  const inTurn = fixture.currentPlayerId;
  for (const device of fixture.players) device.disconnect();
  fixture.wait(ABSENCE_LIMIT_MS * 3);
  assert.equal(fixture.currentPlayerId, inTurn);
});

test('a match forgotten for hours gives way to a new room', () => {
  const fixture = RoomFixture.withRunningMatch(3);
  for (const device of [...fixture.players, fixture.board]) device.disconnect();
  fixture.time.advance(3 * 60 * 60_000 + 1);
  fixture.room.review();
  assert.equal(fixture.room.snapshot().match, null);
  assert.equal(fixture.newDevice().join('André').self!.isHost, true);
});

test('a dropped seat can be reclaimed from another device, and everyone is told', () => {
  const fixture = RoomFixture.withRunningMatch(3);
  const [, beto] = fixture.players;
  const player = beto.self!.player!;
  const other = fixture.newDevice();
  other.send({ type: 'reclaimSeat', player });
  assert.deepEqual(other.violation, { code: 'playerAlreadyBack', player });
  beto.disconnect();
  other.send({ type: 'reclaimSeat', player });
  assert.equal(other.self!.player, player);
  assert.ok(fixture.board.hasSeen('playerReturned', (event) => event.player === player));
  assert.equal(fixture.newDevice(beto.token).self!.player, player);
});

test('whoever leaves does not return, and the last one standing wins', () => {
  const fixture = RoomFixture.withRunningMatch(3);
  const [, beto, caio] = fixture.players;
  const player = beto.self!.player!;
  beto.send({ type: 'leave' });
  assert.equal(beto.self, null);
  assert.equal(fixture.newDevice(beto.token).self, null);
  const newcomer = fixture.newDevice();
  newcomer.send({ type: 'reclaimSeat', player });
  assert.deepEqual(newcomer.violation, { code: 'seatUnavailable' });
  assert.deepEqual(newcomer.join('Davi').violation, { code: 'matchAlreadyStarted' });
  caio.send({ type: 'leave' });
  assert.ok(fixture.board.view.stage === 'ceremony');
  assert.equal(fixture.board.view.ceremony.reason, 'walkover');
});

test('an eliminated player who leaves is released right away', () => {
  const fixture = RoomFixture.withRunningMatch(3);
  const leaving = fixture.players.find((device) => device !== fixture.playerInTurn)!;
  const player = fixture.match.players.find(({ id }) => id === leaving.self!.player)!;
  Object.assign(player, { eliminated: true, eliminationOrder: 0 });
  leaving.send({ type: 'leave' });
  assert.equal(leaving.self, null);
});
