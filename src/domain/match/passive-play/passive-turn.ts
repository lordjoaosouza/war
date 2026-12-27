import type { RandomSource } from '../../random/random-source.ts';
import type { MatchEvent } from '../match-event.ts';
import { currentPlayer } from '../match-queries.ts';
import type { Match } from '../match.ts';
import { executeOrder } from '../orders/execute-order.ts';
import { passiveOrder } from './passive-order.ts';

export function playPassiveTurn(match: Match, random: RandomSource): MatchEvent[] {
  const absent = currentPlayer(match);
  const events: MatchEvent[] = [];
  while (!match.winner && currentPlayer(match) === absent)
    events.push(...executeOrder(match, absent.id, passiveOrder(match), random));
  return events;
}
