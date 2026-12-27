import type { PlayerId } from '#domain/match/match.ts';

export interface Identities {
  newRoomId(): string;
  newPlayerId(): PlayerId;
  newToken(): string;
}
