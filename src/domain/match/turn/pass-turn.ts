import type { MatchContext } from '../match-context.ts';
import { currentPlayer, isInPlay } from '../match-queries.ts';
import type { Match } from '../match.ts';
import { claimWalkover } from '../results/victory.ts';
import { startTurn } from './start-turn.ts';

function advanceToNextPlayer(match: Match): void {
  do {
    match.currentPlayerIndex++;
    if (match.currentPlayerIndex === match.players.length) {
      match.currentPlayerIndex = 0;
      match.round++;
    }
  } while (!isInPlay(currentPlayer(match)));
}

export function passTurn(context: MatchContext): void {
  if (claimWalkover(context)) return;
  advanceToNextPlayer(context.match);
  startTurn(context);
}
