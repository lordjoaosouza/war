import type { MatchContext } from '../match-context.ts';
import { currentPlayer } from '../match-queries.ts';
import { reinforcementIncome } from '../reinforcement/reinforcement-income.ts';
import { claimObjective } from '../results/victory.ts';

export function startTurn(context: MatchContext): void {
  const { match, events } = context;
  const player = currentPlayer(match);
  const pool = reinforcementIncome(match, player.id);
  match.phase = 'reinforcement';
  match.pool = pool;
  match.placements = {};
  match.movements = [];
  match.occupation = null;
  match.lastAttack = null;
  match.conqueredThisTurn = false;
  events.push({
    type: 'turnStarted',
    player: player.id,
    round: match.round,
    territoryArmies: pool.free,
    continentArmies: { ...pool.byContinent },
  });
  claimObjective({ ...context, player });
}
