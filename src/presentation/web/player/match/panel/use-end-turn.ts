import { messages } from '../../../shared/i18n/i18n.ts';
import { useSession } from '../../session/session-context.ts';
import type { Action } from './actions.tsx';

export function useEndTurn(): Action {
  const session = useSession();
  return {
    label: messages.value.turn.endTurn,
    isDisabled: session.lock.isClosed.value,
    onPress: () => void session.order({ type: 'endTurn' }),
  };
}
