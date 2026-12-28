import { messages } from '../../shared/i18n/i18n.ts';
import { LanguageToggle } from '../../shared/i18n/language-toggle.tsx';
import { ButtonBar } from '../../shared/ui/button-bar.tsx';
import { useSession } from '../session/session-context.ts';

export interface MenuBarProps {
  readonly class?: string;
  readonly onLeave?: () => void;
}

export function MenuBar({ class: className, onLeave }: MenuBarProps) {
  const session = useSession();
  const { rules, leave } = messages.value.player.menu;
  return (
    <ButtonBar class={className}>
      <button type="button" onClick={() => session.openSheet('rules')}>
        {rules}
      </button>
      <LanguageToggle />
      {onLeave && (
        <button type="button" onClick={onLeave}>
          {leave}
        </button>
      )}
    </ButtonBar>
  );
}
