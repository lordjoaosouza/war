import type { RandomSource } from '../random/random-source.ts';
import type { MatchEvent } from './match-event.ts';
import type { Match, Player } from './match.ts';

export interface MatchContext {
  readonly match: Match;
  readonly events: MatchEvent[];
}

export interface PlayerContext extends MatchContext {
  readonly player: Player;
}

export interface OrderContext extends PlayerContext {
  readonly random: RandomSource;
}
