import { useEffect } from 'preact/hooks';
import { messages } from '../../shared/i18n/i18n.ts';
import { classNames } from '../../shared/ui/class-names.ts';
import { Presence } from '../../shared/ui/presence.tsx';
import { useSession } from '../session/session-context.ts';
import './notice.css';
import { rejectionText } from './rejection-text.ts';

const EXIT_MS = 160;
const SHORTEST_READING_MS = 3800;
const READING_MS_PER_LETTER = 75;

export function MatchNotice() {
  const session = useSession();
  const { connection } = session;
  const rejection = rejectionText(session);
  const isOffline = connection.status.value === 'dropped';
  const notice = isOffline ? { key: 0, text: messages.value.player.connectionLost } : rejection;

  useEffect(() => {
    if (isOffline || !rejection) return;
    const readingMs = Math.max(SHORTEST_READING_MS, rejection.text.length * READING_MS_PER_LETTER);
    const timer = setTimeout(() => connection.dismissRejection(), readingMs);
    return () => clearTimeout(timer);
  }, [isOffline, rejection?.key]);

  return (
    <div class="notice" role="status">
      <Presence value={notice} exitMs={EXIT_MS}>
        {({ key, text }, isLeaving) => (
          <p key={key} class={classNames(isLeaving && 'leaving')}>
            {text}
          </p>
        )}
      </Presence>
    </div>
  );
}
