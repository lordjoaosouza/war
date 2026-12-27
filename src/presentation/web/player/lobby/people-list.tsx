import type { SeatView } from '#application/contracts/room-view.ts';
import type { PlayerId } from '#domain/match/match.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { Token } from '../../shared/ui/token.tsx';
import './people-list.css';

export interface PeopleListProps {
  readonly seats: readonly SeatView[];
  readonly selfId?: PlayerId;
}

export function PeopleList({ seats, selfId }: PeopleListProps) {
  const { lobby, computer } = messages.value;
  const remarksOn = ({ id, connected, isHost, isComputer }: SeatView): string =>
    [id === selfId && lobby.you, !connected && lobby.offline, isHost && lobby.host, isComputer && computer.remark]
      .filter(Boolean)
      .join(', ');
  return (
    <ol class="people">
      {seats.map((seat) => (
        <li key={seat.id}>
          <Token color={seat.color} isFaded={!seat.connected} />
          <strong>{seat.name}</strong>
          <span>{remarksOn(seat)}</span>
        </li>
      ))}
    </ol>
  );
}
