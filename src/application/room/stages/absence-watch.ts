import type { PlayerId } from '#domain/match/match.ts';
import type { AbsenceView } from '../../contracts/room-view.ts';
import type { PersonSeat } from '../seating/seat.ts';

export const ABSENCE_LIMIT_MS = 75_000;
export const REPEATED_ABSENCE_LIMIT_MS = 12_000;

export class AbsenceWatch {
  private current: AbsenceView | null = null;

  get view(): AbsenceView | null {
    return this.current;
  }

  isWaitingFor(player: PlayerId): boolean {
    return this.current?.player === player;
  }

  hasExpired(now: number): boolean {
    return this.current !== null && now >= this.current.passesAt;
  }

  start(seat: PersonSeat, now: number): void {
    const limitMs = seat.missedLastTurn ? REPEATED_ABSENCE_LIMIT_MS : ABSENCE_LIMIT_MS;
    this.current = { player: seat.id, passesAt: now + limitMs };
  }

  cancel(): boolean {
    const wasWaiting = this.current !== null;
    this.current = null;
    return wasWaiting;
  }
}
