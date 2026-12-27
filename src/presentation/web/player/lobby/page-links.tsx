import { messages } from '../../shared/i18n/i18n.ts';
import { LanguageToggle } from '../../shared/i18n/language-toggle.tsx';
import { useSession } from '../session/session-context.ts';

export interface PageLinksProps {
  readonly canLeave?: boolean;
}

export function PageLinks({ canLeave = false }: PageLinksProps) {
  const session = useSession();
  const { rulebook, playerLobby } = messages.value;
  return (
    <div class="links glass">
      <button type="button" class="text-link" onClick={() => session.openSheet('rules')}>
        {rulebook.title}
      </button>
      <LanguageToggle class="text-link" />
      {canLeave && (
        <button type="button" class="text-link" onClick={() => session.connection.send({ type: 'leave' })}>
          {playerLobby.leaveRoom}
        </button>
      )}
    </div>
  );
}
