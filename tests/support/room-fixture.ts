import assert from 'node:assert/strict';
import { ComputerPlayer } from '#application/computer/computer-player.ts';
import { TEMPERAMENTS } from '#application/computer/temperament.ts';
import type { RoomSnapshot } from '#application/room/room-snapshot.ts';
import { Room } from '#application/room/room.ts';
import { currentPlayer } from '#domain/match/match-queries.ts';
import type { Match } from '#domain/match/match.ts';
import { Device } from './device.ts';
import { ManualTime } from './manual-time.ts';
import { MemoryRoomRepository } from './memory-room-repository.ts';
import { seededChance, seededRandom } from './seeded-random.ts';
import { sequentialIdentities } from './sequential-identities.ts';

const PLAYER_NAMES = ['André', 'Beto', 'Caio', 'Davi', 'Edu', 'Fábio'];
const REVIEW_INTERVAL_MS = 1000;
const OPENING_SCENES_MS = 20_000;
const LONGEST_SCENE_MS = 12_000;
const MAXIMUM_ORDERS = 30_000;

export class RoomFixture {
  readonly time = new ManualTime();
  readonly repository: MemoryRoomRepository;
  readonly room: Room;
  readonly board: Device;
  readonly players: Device[];
  private readonly strategy = new ComputerPlayer(TEMPERAMENTS.hard, seededChance(99));

  constructor(playerCount: number, seed = 5, snapshot: RoomSnapshot | null = null) {
    this.repository = new MemoryRoomRepository(snapshot);
    const services = {
      clock: this.time,
      scheduler: this.time,
      random: seededRandom(seed),
      identities: sequentialIdentities(),
    };
    this.room = new Room(services, this.repository);
    this.board = new Device(this.room, 'board');
    this.players = PLAYER_NAMES.slice(0, playerCount).map((name) => new Device(this.room).join(name));
  }

  static withRunningMatch(playerCount: number, seed?: number): RoomFixture {
    const fixture = new RoomFixture(playerCount, seed);
    fixture.players[0].send({ type: 'start' });
    fixture.wait(OPENING_SCENES_MS);
    return fixture;
  }

  static againstComputers(playerCount: number, computerCount: number, seed?: number): RoomFixture {
    const fixture = new RoomFixture(playerCount, seed);
    const [host] = fixture.players;
    for (let added = 0; added < computerCount; added++) host.send({ type: 'addComputer' });
    host.send({ type: 'start' });
    fixture.wait(OPENING_SCENES_MS);
    return fixture;
  }

  get match(): Match {
    const { match } = this.room.snapshot();
    assert.ok(match, 'no match running');
    return match;
  }

  get currentPlayerId(): string {
    return currentPlayer(this.match).id;
  }

  get isPersonInTurn(): boolean {
    return this.players.some(({ self }) => self?.player === this.currentPlayerId);
  }

  get playerInTurn(): Device {
    return this.deviceOf(this.currentPlayerId);
  }

  deviceOf(player: string): Device {
    const device = this.players.find(({ self }) => self?.player === player);
    assert.ok(device, `nobody plays as ${player}`);
    return device;
  }

  newDevice(token: string | null = null): Device {
    return new Device(this.room, 'player', token);
  }

  wait(durationMs: number): void {
    for (let elapsed = 0; elapsed < durationMs; elapsed += REVIEW_INTERVAL_MS) {
      this.time.advance(REVIEW_INTERVAL_MS);
      this.room.review();
    }
  }

  playAsPerson(): void {
    const device = this.playerInTurn;
    const { player, secrets } = device.self!;
    device.give(this.strategy.chooseOrder(device.match, player!, secrets!));
    assert.equal(device.violation, null);
  }

  playUntilSomeoneWins(): void {
    for (let orders = 0; this.board.view.stage === 'match'; orders++) {
      assert.ok(orders < MAXIMUM_ORDERS, 'the match does not end');
      if (this.isPersonInTurn) this.playAsPerson();
      this.time.advance(LONGEST_SCENE_MS);
    }
  }
}
