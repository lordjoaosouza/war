import { messages } from '../../../shared/i18n/i18n.ts';
import type { Action } from '../../controls/actions.tsx';
import { useSession } from '../../session/session-context.ts';

export function useEndTurn(): Action {
  const session = useSession();
  return {
    label: messages.value.turn.endTurn,
    isDisabled: session.lock.isClosed.value,
    onPress: () => void session.order({ type: 'endTurn' }),
  };
}
