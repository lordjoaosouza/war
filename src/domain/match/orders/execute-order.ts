import type { RandomSource } from '../../random/random-source.ts';
import type { MatchEvent } from '../match-event.ts';
import type { Match, PlayerId } from '../match.ts';
import { RuleViolationError } from '../rule-violation.ts';
import { attack } from './attack.ts';
import { endTurn } from './end-turn.ts';
import { finishAttack } from './finish-attack.ts';
import { finishReinforcement } from './finish-reinforcement.ts';
import { moveArmies } from './move-armies.ts';
import { occupy } from './occupy.ts';
import type { Order, OrderHandler, OrderType } from './order.ts';
import { placeArmies } from './place-armies.ts';
import { requireTurnOf } from './requirements.ts';
import { tradeCards } from './trade-cards.ts';
import { undoMovement } from './undo-movement.ts';
import { withdrawArmies } from './withdraw-armies.ts';

const HANDLERS: { readonly [Type in OrderType]: OrderHandler<Type> } = {
  tradeCards,
  placeArmies,
  withdrawArmies,
  finishReinforcement,
  attack,
  occupy,
  finishAttack,
  moveArmies,
  undoMovement,
  endTurn,
};

const handlerFor = <Type extends OrderType>(type: Type): OrderHandler<Type> => HANDLERS[type];

export function executeOrder(match: Match, playerId: PlayerId, order: Order, random: RandomSource): MatchEvent[] {
  if (match.phase === 'finished') throw new RuleViolationError({ code: 'matchOver' });
  const player = requireTurnOf(match, playerId);
  const events: MatchEvent[] = [];
  handlerFor(order.type)({ match, player, random, events }, order);
  return events;
}
