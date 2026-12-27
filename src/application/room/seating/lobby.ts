import type { ArmyColor } from '#domain/army/army-color.ts';
import { MAXIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import type { PlayerId } from '#domain/match/match.ts';
import { DEFAULT_COMPUTER_LEVEL } from '../../computer/computer-level.ts';
import type { PlayerCommandOf } from '../../contracts/client-message.ts';
import type { SeatView } from '../../contracts/room-view.ts';
import type { Identities } from '../../ports/identities.ts';
import type { Client } from '../client.ts';
import { isSameName, normalizePlayerName } from '../player-name.ts';
import type { LobbySnapshot } from '../room-snapshot.ts';
import { RoomViolationError } from '../room-violation-error.ts';
import { ComputerCrew } from './computer-crew.ts';
import { isPerson, type PersonSeat } from './seat.ts';
import { Seating } from './seating.ts';

const HOST_ABSENCE_LIMIT_MS = 20_000;
const SEAT_ABSENCE_LIMIT_MS = 180_000;

export interface NewSeat {
  readonly player: PlayerId;
  readonly token: string;
}

const absentFor = ({ disconnectedAt }: PersonSeat, now: number): number =>
  disconnectedAt === null ? 0 : now - disconnectedAt;

export class Lobby {
  readonly id: string;
  readonly seating: Seating;
  readonly computers: ComputerCrew;
  private host: PlayerId | null;

  private constructor({ id, host, seats, computerLevel }: LobbySnapshot) {
    this.id = id;
    this.host = host;
    this.seating = new Seating(seats);
    this.computers = new ComputerCrew(this.seating, computerLevel);
  }

  static open(id: string): Lobby {
    return new Lobby({ id, host: null, seats: [], computerLevel: DEFAULT_COMPUTER_LEVEL });
  }

  static restore(snapshot: LobbySnapshot, now: number): Lobby {
    const seats = snapshot.seats.map((seat) =>
      isPerson(seat) ? { ...seat, disconnectedAt: seat.disconnectedAt ?? now } : { ...seat },
    );
    return new Lobby({ ...snapshot, seats });
  }

  snapshot(): LobbySnapshot {
    return { id: this.id, host: this.host, seats: this.seating.all, computerLevel: this.computers.level };
  }

  successor(identities: Identities): Lobby {
    const seats = this.seating.computers.map((seat) => ({ ...seat, id: identities.newPlayerId() }));
    return new Lobby({ ...this.snapshot(), id: identities.newRoomId(), host: null, seats });
  }

  isHost(client: Client): boolean {
    const seat = this.seating.seatOf(client);
    return seat !== null && seat.id === this.host;
  }

  join(client: Client, { name: typedName, color }: PlayerCommandOf<'join'>, { player, token }: NewSeat): void {
    const name = this.requireFreeName(typedName);
    if (this.seating.isFull) this.computers.dismissLast();
    this.computers.giveUpName(name);
    const seat: PersonSeat = {
      kind: 'person',
      id: player,
      name,
      color: this.claimColor(color),
      tokens: [token],
      disconnectedAt: null,
      missedLastTurn: false,
    };
    this.seating.add(seat);
    this.seating.connect(client, seat);
    this.host ??= seat.id;
    client.assignToken(token);
  }

  leave(client: Client): void {
    const seat = this.seating.seatOf(client);
    if (seat) this.removeSeat(seat);
  }

  changeColor(client: Client, color: ArmyColor): void {
    const seat = this.seating.seatOf(client);
    if (!seat || seat.color === color) return;
    if (this.isWornBySomeone(color)) throw new RoomViolationError({ code: 'colorTaken' });
    this.computers.giveUpColor(color, seat.color);
    seat.color = color;
  }

  addComputer(id: PlayerId): void {
    if (this.seating.isFull) throw new RoomViolationError({ code: 'roomFull', maximum: MAXIMUM_PLAYERS });
    this.computers.enlist(id);
  }

  releaseAbsentSeats(now: number): boolean {
    const expired = this.seating.people.filter((seat) => absentFor(seat, now) > SEAT_ABSENCE_LIMIT_MS);
    for (const seat of expired) this.removeSeat(seat);
    const replacesHost = this.isHostMissing(now) && this.seating.hasSomeoneConnected;
    if (replacesHost) this.appointHost();
    return expired.length > 0 || replacesHost;
  }

  appointHost(): void {
    const { people } = this.seating;
    const successor = people.find((seat) => this.seating.isConnected(seat)) ?? people[0];
    this.host = successor?.id ?? null;
  }

  seatViews(): SeatView[] {
    return this.seating.view(this.host);
  }

  private isHostMissing(now: number): boolean {
    const host = this.seating.findPerson(this.host);
    return host !== undefined && absentFor(host, now) > HOST_ABSENCE_LIMIT_MS;
  }

  private removeSeat(seat: PersonSeat): void {
    this.seating.remove(seat);
    if (seat.id === this.host) this.appointHost();
  }

  private requireFreeName(typed: string): string {
    const { people } = this.seating;
    const name = normalizePlayerName(typed);
    if (!name) throw new RoomViolationError({ code: 'nameRequired' });
    if (people.length >= MAXIMUM_PLAYERS) throw new RoomViolationError({ code: 'roomFull', maximum: MAXIMUM_PLAYERS });
    if (people.some((seat) => isSameName(seat.name, name))) throw new RoomViolationError({ code: 'nameTaken', name });
    return name;
  }

  private isWornBySomeone(color: ArmyColor): boolean {
    return this.seating.people.some((seat) => seat.color === color);
  }

  private claimColor(wanted: ArmyColor | null): ArmyColor {
    const { freeColor } = this.seating;
    if (wanted === null || this.isWornBySomeone(wanted)) return freeColor;
    this.computers.giveUpColor(wanted, freeColor);
    return wanted;
  }
}
