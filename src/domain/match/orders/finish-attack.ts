import type { OrderHandler } from './order.ts';
import { requirePhase } from './requirements.ts';

export const finishAttack: OrderHandler<'finishAttack'> = ({ match, player, events }) => {
  requirePhase(match, 'attack');
  match.phase = 'fortification';
  match.lastAttack = null;
  events.push({ type: 'phaseStarted', player: player.id, phase: 'fortification' });
};
