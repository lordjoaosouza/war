import { RuleViolationError } from '../rule-violation.ts';
import type { OrderHandler } from './order.ts';
import { requirePhase } from './requirements.ts';

export const undoMovement: OrderHandler<'undoMovement'> = ({ match, player, events }) => {
  requirePhase(match, 'fortification');
  const undone = match.movements.pop();
  if (!undone) throw new RuleViolationError({ code: 'nothingToUndo' });
  const { from: destination, to: origin, armies } = undone;
  match.board[origin].armies -= armies;
  match.board[destination].armies += armies;
  events.push({ type: 'movementUndone', player: player.id, from: origin, to: destination, armies });
};
