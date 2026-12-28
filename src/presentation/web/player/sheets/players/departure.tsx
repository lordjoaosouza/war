import { messages } from '../../../shared/i18n/i18n.ts';
import { Actions } from '../../controls/actions.tsx';
import { useSession } from '../../session/session-context.ts';
import './departure.css';

export interface DepartureProps {
  readonly onStay: () => void;
}

export function Departure({ onStay }: DepartureProps) {
  const { connection, table } = useSession();
  const { leaveWarning, endWarning, keepPlaying, leaveMatch, endMatch } = messages.value.player.playersSheet;
  const isLastPerson = table.peopleInPlay.length === 1;
  return (
    <div class="departure">
      <p>{isLastPerson ? endWarning : leaveWarning}</p>
      <Actions
        others={[{ label: keepPlaying, onPress: onStay }]}
        primary={{
          label: isLastPerson ? endMatch : leaveMatch,
          hasNoWayBack: true,
          onPress: () => connection.send({ type: 'leave' }),
        }}
      />
    </div>
  );
}
