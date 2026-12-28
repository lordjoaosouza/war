import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizePlayerName } from '#application/room/player-name.ts';
import { RoomFixture } from '../support/room-fixture.ts';

test('the first to join is the host, and only the host starts', () => {
  const { board, players } = new RoomFixture(3);
  assert.deepEqual(players.map(({ self }) => self!.isHost), [true, false, false]);
  players[1].send({ type: 'start' });
  assert.deepEqual(players[1].violation, { code: 'onlyHostDecides' });
  assert.equal(board.view.stage, 'lobby');
  players[0].send({ type: 'start' });
  assert.equal(board.view.stage, 'match');
});

test('a match needs 3 players, and 6 fill the room', () => {
  const fixture = new RoomFixture(2);
  fixture.players[0].send({ type: 'start' });
  assert.deepEqual(fixture.players[0].violation, { code: 'notEnoughPlayers', minimum: 3 });
  for (const name of ['Caio', 'Davi', 'Edu', 'Fábio']) fixture.newDevice().join(name);
  assert.deepEqual(fixture.newDevice().join('Gil').violation, { code: 'roomFull', maximum: 6 });
  assert.equal(new Set(fixture.board.view.seats.map(({ color }) => color)).size, 6);
});

test('names cannot be empty, repeated or deceptive', () => {
  const newcomer = new RoomFixture(1).newDevice();
  assert.deepEqual(newcomer.join('  \u200b ').violation, { code: 'nameRequired' });
  assert.deepEqual(newcomer.join('ANDRE').violation, { code: 'nameTaken', name: 'ANDRE' });
  assert.equal(normalizePlayerName('  Zé\u0000  da\n Silva \u202e'), 'Zé da Silva');
  assert.equal(normalizePlayerName('a name that is too long'), 'a name that is');
});

test('colors can only be changed to a free one', () => {
  const { players } = new RoomFixture(2);
  players[1].send({ type: 'changeColor', color: 'red' });
  assert.deepEqual(players[1].violation, { code: 'colorTaken' });
  players[1].send({ type: 'changeColor', color: 'black' });
  assert.equal(players[1].view.seats[1].color, 'black');
});

test('a host who leaves or disappears hands the room over', () => {
  const fixture = new RoomFixture(3);
  const [andre, beto, caio] = fixture.players;
  andre.send({ type: 'leave' });
  assert.equal(andre.self, null);
  assert.equal(beto.self!.isHost, true);
  beto.disconnect();
  fixture.wait(10_000);
  assert.equal(caio.self!.isHost, false);
  fixture.wait(12_000);
  assert.equal(caio.self!.isHost, true);
  fixture.wait(200_000);
  assert.equal(fixture.board.view.seats.length, 1);
});

test('reloading the page returns to the same seat', () => {
  const fixture = new RoomFixture(3);
  const [host] = fixture.players;
  const seat = host.self!.player;
  host.disconnect();
  const reloaded = fixture.newDevice(host.token);
  assert.deepEqual([reloaded.self!.player, reloaded.self!.isHost], [seat, true]);
  assert.equal(fixture.board.view.seats.length, 3);
});

test('everyone learns the invite as soon as it changes', () => {
  const { room, board } = new RoomFixture(1);
  assert.deepEqual(board.state.invite, { reach: 'computer', address: null });
  room.updateInvite({ reach: 'network', address: null });
  assert.deepEqual(board.state.invite, { reach: 'network', address: null });
  room.updateInvite({ reach: 'internet', address: 'https://example.ts.net' });
  assert.deepEqual(board.state.invite, { reach: 'internet', address: 'https://example.ts.net' });
  const received = board.received.length;
  room.updateInvite({ reach: 'internet', address: 'https://example.ts.net' });
  assert.equal(board.received.length, received);
});
