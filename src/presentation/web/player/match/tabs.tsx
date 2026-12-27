import { messages } from '../../shared/i18n/i18n.ts';
import { ButtonBar } from '../bar/button-bar.tsx';
import { useSession } from '../session/session-context.ts';
import './tabs.css';

export function Tabs() {
  const session = useSession();
  const { tabs } = messages.value.player;
  return (
    <ButtonBar class="tabs">
      <button type="button" onClick={() => session.openSheet('objective')}>
        {tabs.objective}
      </button>
      <button type="button" onClick={() => session.openSheet('hand')}>
        {tabs.cards} <b>{session.table.secrets?.hand.length ?? 0}</b>
      </button>
      <button type="button" onClick={() => session.openSheet('players')}>
        {tabs.players}
      </button>
    </ButtonBar>
  );
}
