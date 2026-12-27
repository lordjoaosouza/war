import { occupyTerritory } from '../combat/occupy-territory.ts';
import type { PlayerContext } from '../match-context.ts';
import type { MatchEvent } from '../match-event.ts';
import { currentPlayer, findPlayer, isInPlay } from '../match-queries.ts';
import type { Match, PlayerId } from '../match.ts';
import { claimWalkover } from '../results/victory.ts';
import { passTurn } from './pass-turn.ts';

function leaveMatch(context: PlayerContext, isTheirTurn: boolean): void {
  const { player, events } = context;
  player.deserted = true;
  events.push({ type: 'playerDeserted', player: player.id });
  if (isTheirTurn) passTurn(context);
  else claimWalkover(context);
}

export function desertMatch(match: Match, playerId: PlayerId): MatchEvent[] {
  const player = findPlayer(match, playerId);
  if (match.winner || !player || !isInPlay(player)) return [];
  const context = { match, player, events: [] };
  const isTheirTurn = currentPlayer(match) === player;
  if (isTheirTurn && match.occupation) occupyTerritory(context, match.occupation, match.occupation.minimum);
  if (!match.winner) leaveMatch(context, isTheirTurn);
  return context.events;
}
