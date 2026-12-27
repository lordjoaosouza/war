import type { MatchContext } from '../match-context.ts';
import type { Occupation } from '../match.ts';

export function enterTerritory({ match, events }: MatchContext, { from, to }: Occupation, armies: number): void {
  match.board[from].armies -= armies;
  match.board[to].armies += armies;
  match.occupation = null;
  match.phase = 'attack';
  events.push({ type: 'territoryOccupied', player: match.board[to].owner, from, to, armies });
}
