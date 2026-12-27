import type { PlayerView } from '#application/contracts/match-view.ts';
import type { PlayerId } from '#domain/match/match.ts';

export const findPlayer = (players: readonly PlayerView[], id: PlayerId): PlayerView =>
  players.find((player) => player.id === id)!;
