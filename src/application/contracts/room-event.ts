import type { MatchEvent } from '#domain/match/match-event.ts';
import type { PlayerId } from '#domain/match/match.ts';

export interface PlayerReturned {
  readonly type: 'playerReturned';
  readonly player: PlayerId;
}

export type RoomEvent = MatchEvent | PlayerReturned;

export type RoomEventType = RoomEvent['type'];

export type RoomEventOf<Type extends RoomEventType> = Extract<RoomEvent, { type: Type }>;
