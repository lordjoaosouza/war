import type { Match, PlayerId } from '#domain/match/match.ts';
import type { ComputerLevel } from '../computer/computer-level.ts';
import type { Seat } from './seating/seat.ts';

export const SNAPSHOT_VERSION = 4;

export interface LobbySnapshot {
  readonly id: string;
  readonly host: PlayerId | null;
  readonly seats: readonly Seat[];
  readonly computerLevel: ComputerLevel;
}

export interface StageSnapshot {
  readonly lobby: LobbySnapshot;
  readonly match: Match | null;
}

export interface RoomSnapshot extends StageSnapshot {
  readonly version: typeof SNAPSHOT_VERSION;
  readonly savedAt: number;
}
