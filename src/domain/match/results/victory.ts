import { enterTerritory } from '../combat/enter-territory.ts';
import type { MatchContext, PlayerContext } from '../match-context.ts';
import { playersInPlay } from '../match-queries.ts';
import type { VictoryReason } from '../match.ts';
import { hasAccomplishedObjective } from '../objectives/objective-status.ts';
import { emptyPool } from '../reinforcement/reinforcement-pool.ts';

function declareVictory(context: PlayerContext, reason: VictoryReason): void {
  const { match, player, events } = context;
  if (match.occupation) enterTerritory(context, match.occupation, match.occupation.maximum);
  match.winner = { player: player.id, reason };
  match.phase = 'finished';
  match.pool = emptyPool();
  events.push({ type: 'matchWon', player: player.id, reason });
}

export function claimObjective(context: PlayerContext): void {
  const { match, player } = context;
  if (!match.winner && hasAccomplishedObjective(match, player)) declareVictory(context, 'objective');
}

export function claimDomination(context: PlayerContext): void {
  const { match } = context;
  if (match.winner || playersInPlay(match).length > 1) return;
  const desertersRemain = match.players.some(({ deserted, eliminated }) => deserted && !eliminated);
  declareVictory(context, desertersRemain ? 'walkover' : 'domination');
}

export function claimWalkover(context: MatchContext): boolean {
  const [survivor, ...others] = playersInPlay(context.match);
  if (others.length > 0) return false;
  if (survivor && !context.match.winner) declareVictory({ ...context, player: survivor }, 'walkover');
  return true;
}
