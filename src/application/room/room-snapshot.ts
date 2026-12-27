import type { Match, PlayerId } from '#domain/match/match.ts';
import type { Seat } from './seating/seat.ts';

export const SNAPSHOT_VERSION = 3;

export interface LobbySnapshot {
  readonly id: string;
  readonly host: PlayerId | null;
  readonly seats: readonly Seat[];
}

export interface StageSnapshot {
  readonly lobby: LobbySnapshot;
  readonly match: Match | null;
}

export interface RoomSnapshot extends StageSnapshot {
  readonly version: typeof SNAPSHOT_VERSION;
  readonly savedAt: number;
}
