import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { LobbyRoomView, SeatView } from '#application/contracts/room-view.ts';
import type { Device } from '../support/device.ts';
import { RoomFixture } from '../support/room-fixture.ts';

function lobbyOn({ view }: Device): LobbyRoomView {
  assert.ok(view.stage === 'lobby');
  return view;
}

const computersOn = (device: Device): SeatView[] => lobbyOn(device).seats.filter(({ isComputer }) => isComputer);

const namesOf = (seats: readonly SeatView[]): string[] => seats.map(({ name }) => name);

function addComputers(host: Device, count: number): void {
  for (let added = 0; added < count; added++) host.send({ type: 'addComputer' });
}

test('the host fills the room with computers and starts alone', () => {
  const { board, players } = new RoomFixture(1);
  const [host] = players;
  addComputers(host, 2);
  const computers = computersOn(board);
  assert.equal(computers.length, 2);
  assert.ok(computers.every(({ connected, isHost }) => connected && !isHost));
  assert.equal(new Set(lobbyOn(board).seats.map(({ color }) => color)).size, 3);
  host.send({ type: 'start' });
  assert.equal(board.view.stage, 'match');
  assert.deepEqual(
    board.match.players.filter(({ isComputer }) => isComputer).map(({ name }) => name).toSorted(),
    namesOf(computers).toSorted(),
  );
});

test('the host chooses one level for every computer', () => {
  const { board, players } = new RoomFixture(1);
  assert.equal(lobbyOn(board).computerLevel, 'medium');
  players[0].send({ type: 'changeLevel', level: 'hard' });
  assert.equal(lobbyOn(board).computerLevel, 'hard');
});

test('the last computer to arrive is the first to go', () => {
  const { board, players } = new RoomFixture(1);
  addComputers(players[0], 3);
  const [first, second] = namesOf(computersOn(board));
  players[0].send({ type: 'removeComputer' });
  assert.deepEqual(namesOf(computersOn(board)), [first, second]);
  for (let extra = 0; extra < 3; extra++) players[0].send({ type: 'removeComputer' });
  assert.deepEqual(computersOn(board), []);
});

test('only the host decides about the computers', () => {
  const { board, players } = new RoomFixture(2);
  for (const command of [
    { type: 'addComputer' },
    { type: 'removeComputer' },
    { type: 'changeLevel', level: 'easy' },
  ] as const) {
    players[1].send(command);
    assert.deepEqual(players[1].violation, { code: 'onlyHostDecides' });
  }
  assert.deepEqual([computersOn(board).length, lobbyOn(board).computerLevel], [0, 'medium']);
});

test('computers fit up to the sixth seat', () => {
  const { board, players } = new RoomFixture(2);
  addComputers(players[0], 5);
  assert.deepEqual(players[0].violation, { code: 'roomFull', maximum: 6 });
  assert.equal(computersOn(board).length, 4);
});

describe('people come before computers', () => {
  test('whoever arrives at a full room takes the seat of a computer', () => {
    const fixture = new RoomFixture(1);
    addComputers(fixture.players[0], 5);
    const beto = fixture.newDevice().join('Beto');
    assert.equal(beto.violation, null);
    assert.equal(lobbyOn(fixture.board).seats.length, 6);
    assert.equal(computersOn(fixture.board).length, 4);
  });

  test('they are the first on the list', () => {
    const fixture = new RoomFixture(1);
    addComputers(fixture.players[0], 2);
    fixture.newDevice().join('Beto');
    assert.deepEqual(
      lobbyOn(fixture.board).seats.map(({ isComputer }) => isComputer),
      [false, false, true, true],
    );
  });

  test('a room full of people is still full', () => {
    const fixture = new RoomFixture(6);
    assert.deepEqual(fixture.newDevice().join('Gil').violation, { code: 'roomFull', maximum: 6 });
  });

  test('a computer gives up its color to whoever arrives and to whoever changes', () => {
    const fixture = new RoomFixture(1);
    const [host] = fixture.players;
    addComputers(host, 2);
    const [first, second] = computersOn(fixture.board);
    const beto = fixture.newDevice();
    beto.send({ type: 'join', name: 'Beto', color: first.color });
    host.send({ type: 'changeColor', color: second.color });
    const colorOf = (name: string) => lobbyOn(fixture.board).seats.find((seat) => seat.name === name)!.color;
    assert.deepEqual([colorOf('Beto'), colorOf('André')], [first.color, second.color]);
    assert.equal(new Set(lobbyOn(fixture.board).seats.map(({ color }) => color)).size, 4);
  });

  test('a computer changes its name when somebody arrives with it', () => {
    const fixture = new RoomFixture(1);
    addComputers(fixture.players[0], 2);
    const [{ name }] = computersOn(fixture.board);
    assert.equal(fixture.newDevice().join(name.toUpperCase()).violation, null);
    const names = namesOf(lobbyOn(fixture.board).seats).map((seated) => seated.toLowerCase());
    assert.equal(new Set(names).size, 4);
  });
});

test('computers wait for the next host when everybody leaves', () => {
  const fixture = new RoomFixture(1);
  const [andre] = fixture.players;
  addComputers(andre, 2);
  andre.send({ type: 'leave' });
  assert.ok(lobbyOn(fixture.board).seats.every(({ isHost }) => !isHost));
  const beto = fixture.newDevice().join('Beto');
  assert.equal(beto.self!.isHost, true);
  assert.equal(computersOn(fixture.board).length, 2);
});

test('computers and their level survive a restart', () => {
  const fixture = new RoomFixture(1);
  addComputers(fixture.players[0], 2);
  fixture.players[0].send({ type: 'changeLevel', level: 'easy' });
  const restarted = new RoomFixture(0, 1, fixture.repository.load());
  assert.deepEqual(computersOn(restarted.board), computersOn(fixture.board));
  assert.equal(lobbyOn(restarted.board).computerLevel, 'easy');
  restarted.wait(300_000);
  assert.equal(computersOn(restarted.board).length, 2);
});
