import type { MatchView } from '#application/contracts/match-view.ts';
import type { PlayerId } from '#domain/match/match.ts';

export function playersBefore({ players, currentPlayer }: MatchView, self: PlayerId): string[] {
  if (currentPlayer === self) return [];
  const current = players.findIndex(({ id }) => id === currentPlayer);
  const upcoming = [...players.slice(current + 1), ...players.slice(0, current)];
  return upcoming
    .slice(0, upcoming.findIndex(({ id }) => id === self))
    .filter(({ eliminated, deserted }) => !eliminated && !deserted)
    .map(({ name }) => name);
}
