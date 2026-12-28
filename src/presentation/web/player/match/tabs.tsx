import { messages } from '../../shared/i18n/i18n.ts';
import { ButtonBar } from '../../shared/ui/button-bar.tsx';
import { classNames } from '../../shared/ui/class-names.ts';
import { useSession } from '../session/session-context.ts';
import './tabs.css';

export interface TabsProps {
  readonly class?: string;
}

export function Tabs({ class: className }: TabsProps) {
  const session = useSession();
  const { tabs } = messages.value.player;
  return (
    <ButtonBar class={classNames('tabs', className)}>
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
