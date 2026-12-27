import type { PlayerId } from '#domain/match/match.ts';
import type { SeatView } from '../../contracts/room-view.ts';
import type { Client } from '../client.ts';
import type { Seat } from './seat.ts';

export class Seating {
  private seats: Seat[];
  private readonly seatByClient = new Map<Client, Seat>();

  constructor(seats: readonly Seat[] = []) {
    this.seats = [...seats];
  }

  get all(): readonly Seat[] {
    return this.seats;
  }

  get hasSomeoneConnected(): boolean {
    return this.seatByClient.size > 0;
  }

  find(id: PlayerId | null): Seat | undefined {
    return this.seats.find((seat) => seat.id === id);
  }

  seatOf(client: Client): Seat | null {
    return this.seatByClient.get(client) ?? null;
  }

  isConnected(seat: Seat): boolean {
    return [...this.seatByClient.values()].includes(seat);
  }

  isPresent(player: PlayerId): boolean {
    const seat = this.find(player);
    return seat !== undefined && this.isConnected(seat);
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

  connect(client: Client, seat: Seat): void {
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
    const seat = this.seats.find(({ tokens }) => tokens.includes(token));
    if (!seat) return { isKnown: false, hasReturned: false };
    const hasReturned = !this.isConnected(seat);
    this.connect(client, seat);
    return { isKnown: true, hasReturned };
  }

  view(host: PlayerId | null): SeatView[] {
    return this.seats.map((seat) => ({
      id: seat.id,
      name: seat.name,
      color: seat.color,
      connected: this.isConnected(seat),
      isHost: seat.id === host,
    }));
  }
}
