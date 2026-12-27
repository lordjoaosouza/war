import { endTurn as finishTurn } from '../turn/end-turn.ts';
import type { OrderHandler } from './order.ts';
import { requirePhase } from './requirements.ts';

export const endTurn: OrderHandler<'endTurn'> = (context) => {
  requirePhase(context.match, 'attack', 'fortification');
  finishTurn(context);
};
