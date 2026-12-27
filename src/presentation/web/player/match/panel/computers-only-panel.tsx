import { messages } from '../../../shared/i18n/i18n.ts';
import { useSession } from '../../session/session-context.ts';
import { Actions } from './actions.tsx';
import { NewsList } from './news-list.tsx';

export function ComputersOnlyPanel() {
  const { connection } = useSession();
  const { computersOnly } = messages.value.turn;
  return (
    <>
      <h2>{computersOnly.title}</h2>
      <p class="hint">{computersOnly.whatNow}</p>
      <NewsList />
      <Actions primary={{ label: computersOnly.startAnother, onPress: () => connection.send({ type: 'leave' }) }} />
    </>
  );
}
