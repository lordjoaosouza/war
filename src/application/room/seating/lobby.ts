import { ARMY_COLORS, type ArmyColor } from '#domain/army/army-color.ts';
import { MAXIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { PlayerCommandOf } from '../../contracts/client-message.ts';
import type { SeatView } from '../../contracts/room-view.ts';
import type { Client } from '../client.ts';
import { isSameName, normalizePlayerName } from '../player-name.ts';
import type { LobbySnapshot } from '../room-snapshot.ts';
import { RoomViolationError } from '../room-violation-error.ts';
import type { Seat } from './seat.ts';
import { Seating } from './seating.ts';

const HOST_ABSENCE_LIMIT_MS = 20_000;
const SEAT_ABSENCE_LIMIT_MS = 180_000;

export interface NewSeat {
  readonly player: PlayerId;
  readonly token: string;
}

const absentFor = ({ disconnectedAt }: Seat, now: number): number =>
  disconnectedAt === null ? 0 : now - disconnectedAt;

export class Lobby {
  readonly id: string;
  readonly seating: Seating;
  private host: PlayerId | null;

  constructor(id: string, seats: readonly Seat[] = [], host: PlayerId | null = null) {
    this.id = id;
    this.seating = new Seating(seats);
    this.host = host;
  }

  static restore({ id, seats, host }: LobbySnapshot, now: number): Lobby {
    const awaitingReturn = seats.map((seat) => ({ ...seat, disconnectedAt: seat.disconnectedAt ?? now }));
    return new Lobby(id, awaitingReturn, host);
  }

  snapshot(): LobbySnapshot {
    return { id: this.id, host: this.host, seats: this.seating.all };
  }

  isHost(client: Client): boolean {
    const seat = this.seating.seatOf(client);
    return seat !== null && seat.id === this.host;
  }

  join(client: Client, { name: typedName, color }: PlayerCommandOf<'join'>, { player, token }: NewSeat): void {
    const name = this.requireFreeName(typedName);
    const seat: Seat = {
      id: player,
      name,
      color: this.pickColor(color),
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
    if (!this.isColorFree(color)) throw new RoomViolationError({ code: 'colorTaken' });
    seat.color = color;
  }

  releaseAbsentSeats(now: number): boolean {
    const expired = this.seating.all.filter((seat) => absentFor(seat, now) > SEAT_ABSENCE_LIMIT_MS);
    for (const seat of expired) this.removeSeat(seat);
    const replacesHost = this.isHostMissing(now) && this.seating.hasSomeoneConnected;
    if (replacesHost) this.appointHost();
    return expired.length > 0 || replacesHost;
  }

  appointHost(): void {
    const { all } = this.seating;
    const successor = all.find((seat) => this.seating.isConnected(seat)) ?? all[0];
    this.host = successor?.id ?? null;
  }

  seatViews(): SeatView[] {
    return this.seating.view(this.host);
  }

  private isHostMissing(now: number): boolean {
    const host = this.seating.find(this.host);
    return host !== undefined && absentFor(host, now) > HOST_ABSENCE_LIMIT_MS;
  }

  private removeSeat(seat: Seat): void {
    this.seating.remove(seat);
    if (seat.id === this.host) this.appointHost();
  }

  private requireFreeName(typed: string): string {
    const name = normalizePlayerName(typed);
    if (!name) throw new RoomViolationError({ code: 'nameRequired' });
    if (this.seating.all.length >= MAXIMUM_PLAYERS)
      throw new RoomViolationError({ code: 'roomFull', maximum: MAXIMUM_PLAYERS });
    if (this.seating.all.some((seat) => isSameName(seat.name, name)))
      throw new RoomViolationError({ code: 'nameTaken', name });
    return name;
  }

  private isColorFree(color: ArmyColor): boolean {
    return this.seating.all.every((seat) => seat.color !== color);
  }

  private pickColor(wanted: ArmyColor | null): ArmyColor {
    if (wanted && this.isColorFree(wanted)) return wanted;
    return ARMY_COLORS.find((color) => this.isColorFree(color))!;
  }
}
