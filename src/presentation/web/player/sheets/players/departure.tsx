import { useLayoutEffect, useRef } from 'preact/hooks';
import { messages } from '../../../shared/i18n/i18n.ts';
import { useSession } from '../../session/session-context.ts';
import './departure.css';

export interface DepartureProps {
  readonly onStay: () => void;
}

export function Departure({ onStay }: DepartureProps) {
  const { connection, table } = useSession();
  const question = useRef<HTMLDivElement>(null);
  const { leaveWarning, endWarning, keepPlaying, leaveMatch, endMatch } = messages.value.player.playersSheet;
  const isLastPerson = table.peopleInPlay.length === 1;
  useLayoutEffect(() => question.current!.scrollIntoView({ block: 'nearest' }), []);
  return (
    <div ref={question} class="departure">
      <p>{isLastPerson ? endWarning : leaveWarning}</p>
      <button type="button" class="button" onClick={onStay}>
        {keepPlaying}
      </button>
      <button type="button" class="button danger" onClick={() => connection.send({ type: 'leave' })}>
        {isLastPerson ? endMatch : leaveMatch}
      </button>
    </div>
  );
}
