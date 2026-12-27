import { HAND_LIMIT } from '../../cards/trade-value.ts';
import { totalArmies } from '../reinforcement/reinforcement-pool.ts';
import { RuleViolationError } from '../rule-violation.ts';
import { endTurn } from '../turn/end-turn.ts';
import type { OrderHandler } from './order.ts';
import { requirePhase } from './requirements.ts';

const PLACEMENT_ONLY_ROUND = 1;

export const finishReinforcement: OrderHandler<'finishReinforcement'> = (context) => {
  const { match, player, events } = context;
  requirePhase(match, 'reinforcement');
  if (player.hand.length >= HAND_LIMIT) throw new RuleViolationError({ code: 'tradeRequired', handLimit: HAND_LIMIT });
  const armies = totalArmies(match.pool);
  if (armies > 0) throw new RuleViolationError({ code: 'armiesLeftToPlace', armies });
  match.placements = {};
  if (match.round === PLACEMENT_ONLY_ROUND) return endTurn(context);
  match.phase = 'attack';
  events.push({ type: 'phaseStarted', player: player.id, phase: 'attack' });
};
