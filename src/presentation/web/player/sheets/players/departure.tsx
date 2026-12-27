import { useState } from 'preact/hooks';
import { messages } from '../../../shared/i18n/i18n.ts';
import { useSession } from '../../session/session-context.ts';
import './departure.css';

export function Departure() {
  const { connection } = useSession();
  const { leaveWarning, keepPlaying, leaveMatch } = messages.value.player.playersSheet;
  const [isConfirming, confirm] = useState(false);
  if (!isConfirming)
    return (
      <div class="departure">
        <button type="button" class="text-link" onClick={() => confirm(true)}>
          {leaveMatch}
        </button>
      </div>
    );
  return (
    <div class="departure">
      <p>{leaveWarning}</p>
      <button type="button" class="button" onClick={() => confirm(false)}>
        {keepPlaying}
      </button>
      <button type="button" class="button danger" onClick={() => connection.send({ type: 'leave' })}>
        {leaveMatch}
      </button>
    </div>
  );
}
