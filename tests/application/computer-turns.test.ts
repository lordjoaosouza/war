import assert from 'node:assert/strict';
import { test } from 'node:test';
import { totalDuration } from '#application/pacing/scene-duration.ts';
import { TERRITORY_IDS } from '#domain/board/territories.ts';
import type { Player } from '#domain/match/match.ts';
import { RoomFixture } from '../support/room-fixture.ts';

const LONGEST_PAUSE_MS = 500;
const CEREMONY_AND_LAST_SCENES_MS = 120_000;
const TURNS_PATIENCE = 600;

const computerNames = ({ board }: RoomFixture): string[] =>
  board.view.seats.filter(({ isComputer }) => isComputer).map(({ name }) => name);

const stageOf = ({ board }: RoomFixture): string => board.view.stage;

function playUntilComputerTurn(fixture: RoomFixture): void {
  for (let orders = 0; fixture.isPersonInTurn; orders++) {
    assert.ok(orders < TURNS_PATIENCE, 'no computer ever plays');
    if (fixture.match.phase === 'reinforcement') fixture.playAsPerson();
    else fixture.playerInTurn.give({ type: 'endTurn' });
  }
}

function eliminate(fixture: RoomFixture, player: Player, conqueror: Player): void {
  player.eliminated = true;
  for (const id of TERRITORY_IDS)
    if (fixture.match.board[id].owner === player.id) fixture.match.board[id].owner = conqueror.id;
}

test('one person plays a whole match against two computers, and the next room keeps them', () => {
  const fixture = RoomFixture.againstComputers(1, 2, 12);
  const [andre] = fixture.players;
  const computers = computerNames(fixture);
  fixture.playUntilSomeoneWins();
  assert.equal(stageOf(fixture), 'ceremony');
  assert.deepEqual(computerNames(fixture), computers);
  assert.equal(andre.join('André').self!.isHost, true);
  fixture.wait(CEREMONY_AND_LAST_SCENES_MS);
  assert.equal(stageOf(fixture), 'lobby');
  assert.deepEqual(computerNames(fixture), computers);
  andre.send({ type: 'start' });
  assert.equal(stageOf(fixture), 'match');
});

test('a computer waits for the scenes to end before it plays', () => {
  const fixture = RoomFixture.againstComputers(1, 2);
  playUntilComputerTurn(fixture);
  const { board, room, time } = fixture;
  const before = board.received.length;
  time.advance(totalDuration(board.state));
  room.review();
  assert.equal(board.received.length, before);
  time.advance(LONGEST_PAUSE_MS);
  assert.ok(board.received.length > before);
});

test('battles that involve a person keep their tempo, and the others are quicker', () => {
  const fixture = RoomFixture.againstComputers(1, 2, 12);
  const person = fixture.players[0].self!.player!;
  fixture.playUntilSomeoneWins();
  const paces = { withPerson: new Set<number>(), amongComputers: new Set<number>() };
  for (const message of fixture.board.received) {
    if (message.type !== 'state') continue;
    for (const event of message.events) {
      if (event.type !== 'battleFought') continue;
      const involvesPerson = event.player === person || event.defender === person;
      paces[involvesPerson ? 'withPerson' : 'amongComputers'].add(message.pace);
    }
  }
  assert.deepEqual([...paces.withPerson], [1]);
  assert.deepEqual([...paces.amongComputers], [1.5]);
});

test('computers stop while nobody watches and go on when somebody returns', () => {
  const fixture = RoomFixture.againstComputers(1, 2);
  const [andre] = fixture.players;
  playUntilComputerTurn(fixture);
  for (const device of [fixture.board, andre]) device.disconnect();
  const paused = JSON.stringify(fixture.match);
  fixture.wait(60_000);
  assert.equal(JSON.stringify(fixture.match), paused);
  fixture.newDevice(andre.token);
  fixture.wait(5000);
  assert.notEqual(JSON.stringify(fixture.match), paused);
});

test('when the last person leaves, the room reopens with the same computers', () => {
  const fixture = RoomFixture.againstComputers(1, 3);
  const [andre] = fixture.players;
  const computers = computerNames(fixture);
  andre.send({ type: 'leave' });
  assert.equal(stageOf(fixture), 'lobby');
  assert.deepEqual(computerNames(fixture), computers);
  assert.equal(andre.join('André').self!.isHost, true);
});

test('whoever leaves does not end the match of a friend', () => {
  const fixture = RoomFixture.againstComputers(2, 2);
  fixture.players[0].send({ type: 'leave' });
  assert.equal(stageOf(fixture), 'match');
  fixture.players[1].send({ type: 'leave' });
  assert.equal(stageOf(fixture), 'lobby');
});

test('the eliminated can close a match that is left to the computers', () => {
  const fixture = RoomFixture.againstComputers(2, 2);
  const { match, players } = fixture;
  const [andre, beto] = players.map(({ self }) => match.players.find(({ id }) => id === self!.player)!);
  const computer = match.players.find((player) => player !== andre && player !== beto)!;
  match.currentPlayerIndex = match.players.indexOf(computer);
  eliminate(fixture, andre, computer);
  players[0].send({ type: 'leave' });
  assert.equal(stageOf(fixture), 'match');
  eliminate(fixture, beto, computer);
  players[1].send({ type: 'leave' });
  assert.equal(stageOf(fixture), 'lobby');
});

test('the seat of a computer cannot be reclaimed', () => {
  const fixture = RoomFixture.againstComputers(1, 2);
  const { id } = fixture.board.view.seats.find(({ isComputer }) => isComputer)!;
  const stranger = fixture.newDevice();
  stranger.send({ type: 'reclaimSeat', player: id });
  assert.deepEqual(stranger.violation, { code: 'seatUnavailable' });
});

test('a restarted server goes on with the turn of a computer', () => {
  const fixture = RoomFixture.againstComputers(1, 2);
  playUntilComputerTurn(fixture);
  const before = JSON.stringify(fixture.match);
  const restarted = new RoomFixture(0, 1, fixture.repository.load());
  restarted.wait(5000);
  assert.notEqual(JSON.stringify(restarted.match), before);
});
