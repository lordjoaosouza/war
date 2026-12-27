import { messages } from '../../shared/i18n/i18n.ts';
import { useSession } from '../session/session-context.ts';
import './notice.css';

export function OfflineNotice() {
  const { status } = useSession().connection;
  return (
    <div class="notice offline" role="status">
      {status.value === 'dropped' && <p>{messages.value.player.connectionLost}</p>}
    </div>
  );
}
