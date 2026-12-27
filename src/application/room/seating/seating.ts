import { ARMY_COLORS, type ArmyColor } from '#domain/army/army-color.ts';
import { MAXIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { SeatView } from '../../contracts/room-view.ts';
import type { Attendance } from '../../views/match-view.ts';
import type { Client } from '../client.ts';
import { isComputer, isPerson, type ComputerSeat, type PersonSeat, type Seat } from './seat.ts';

export class Seating implements Attendance {
  private seats: Seat[];
  private readonly seatByClient = new Map<Client, PersonSeat>();

  constructor(seats: readonly Seat[] = []) {
    this.seats = [...seats];
  }

  get all(): readonly Seat[] {
    return this.seats;
  }

  get people(): readonly PersonSeat[] {
    return this.seats.filter(isPerson);
  }

  get computers(): readonly ComputerSeat[] {
    return this.seats.filter(isComputer);
  }

  get isFull(): boolean {
    return this.seats.length >= MAXIMUM_PLAYERS;
  }

  get freeColor(): ArmyColor {
    return ARMY_COLORS.find((color) => this.seats.every((seat) => seat.color !== color))!;
  }

  get hasSomeoneConnected(): boolean {
    return this.seatByClient.size > 0;
  }

  findPerson(id: PlayerId | null): PersonSeat | undefined {
    return this.people.find((seat) => seat.id === id);
  }

  seatOf(client: Client): PersonSeat | null {
    return this.seatByClient.get(client) ?? null;
  }

  isConnected(seat: Seat): boolean {
    return isComputer(seat) || [...this.seatByClient.values()].includes(seat);
  }

  isPresent(player: PlayerId): boolean {
    return this.seats.some((seat) => seat.id === player && this.isConnected(seat));
  }

  isComputer(player: PlayerId): boolean {
    return this.computers.some(({ id }) => id === player);
  }

  add(seat: Seat): void {
    this.seats.push(seat);
  }

  remove(seat: Seat): void {
    this.seats = this.seats.filter((other) => other !== seat);
    this.vacate(seat);
  }

  vacate(seat: Seat): void {
    for (const [client, occupied] of this.seatByClient) if (occupied === seat) this.seatByClient.delete(client);
  }

  connect(client: Client, seat: PersonSeat): void {
    this.seatByClient.set(client, seat);
    seat.disconnectedAt = null;
    seat.missedLastTurn = false;
  }

  disconnect(client: Client, now: number): boolean {
    const seat = this.seatOf(client);
    this.seatByClient.delete(client);
    if (!seat || this.isConnected(seat)) return false;
    seat.disconnectedAt = now;
    return true;
  }

  recognize(client: Client, token: string): { readonly isKnown: boolean; readonly hasReturned: boolean } {
    const seat = this.people.find(({ tokens }) => tokens.includes(token));
    if (!seat) return { isKnown: false, hasReturned: false };
    const hasReturned = !this.isConnected(seat);
    this.connect(client, seat);
    return { isKnown: true, hasReturned };
  }

  view(host: PlayerId | null): SeatView[] {
    return [...this.people, ...this.computers].map((seat) => ({
      id: seat.id,
      name: seat.name,
      color: seat.color,
      connected: this.isConnected(seat),
      isHost: seat.id === host,
      isComputer: isComputer(seat),
    }));
  }
}
