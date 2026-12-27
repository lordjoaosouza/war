import assert from 'node:assert/strict';
import { test } from 'node:test';
import { orderHoldTime } from '#application/pacing/scene-duration.ts';
import { territoriesOwnedBy } from '#domain/match/match-queries.ts';
import { RoomFixture } from '../support/room-fixture.ts';

test('the board never receives secrets and never commands', () => {
  const { board, players } = RoomFixture.withRunningMatch(3);
  board.join('Edu');
  board.give({ type: 'finishReinforcement' });
  assert.equal(board.view.seats.length, 3);
  assert.equal(board.self, null);
  assert.ok(board.received.every((message) => message.type === 'state' && message.self === null));
  const seenByBoard = JSON.stringify(board.received);
  for (const device of players) {
    const { objective } = device.self!.secrets!;
    assert.ok(!seenByBoard.includes(`"${objective.id}"`), 'objective leaked to the board');
    assert.ok(!seenByBoard.includes(device.token!), 'token leaked to the board');
    for (const other of players.filter((candidate) => candidate !== device))
      assert.ok(!JSON.stringify(other.received).includes(device.token!), 'token leaked to another player');
  }
});

test('orders out of turn or before the scene ends are refused', () => {
  const running = RoomFixture.withRunningMatch(3);
  const waiting = running.players.find((device) => device !== running.playerInTurn)!;
  waiting.give({ type: 'finishReinforcement' });
  assert.deepEqual(waiting.violation, { code: 'notYourTurn', currentPlayer: running.currentPlayerId });
  const opening = new RoomFixture(3);
  opening.players[0].send({ type: 'start' });
  opening.playerInTurn.give({ type: 'finishReinforcement' });
  assert.deepEqual(opening.playerInTurn.violation, { code: 'waitForBoard' });
});

test('an order that arrives just before the scene ends waits for it', () => {
  const fixture = new RoomFixture(3);
  fixture.players[0].send({ type: 'start' });
  const device = fixture.playerInTurn;
  const [territory] = territoriesOwnedBy(fixture.match, fixture.currentPlayerId);
  const rejections = (): number => device.received.filter(({ type }) => type === 'rejected').length;
  fixture.time.advance(orderHoldTime(device.state.events) - 400);
  device.give({ type: 'placeArmies', territory, armies: 1 });
  assert.deepEqual([device.match.pool.free, rejections()], [7, 0]);
  fixture.time.advance(400);
  assert.equal(device.match.pool.free, 6);
});

test('orders outside a match are refused', () => {
  const [host] = new RoomFixture(3).players;
  host.give({ type: 'endTurn' });
  assert.deepEqual(host.violation, { code: 'noMatchRunning' });
});
