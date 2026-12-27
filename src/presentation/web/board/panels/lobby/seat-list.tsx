import type { SeatView } from '#application/contracts/room-view.ts';
import { MAXIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import type { WebMessages } from '../../../../i18n/messages/web-messages.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { Token } from '../../../shared/ui/token.tsx';
import './seat-list.css';

export interface SeatListProps {
  readonly seats: readonly SeatView[];
}

function remarkOn({ connected, isHost, isComputer }: SeatView, { lobby, computer }: WebMessages): string | null {
  if (!connected) return lobby.offline;
  if (isHost) return lobby.host;
  return isComputer ? computer.remark : null;
}

function TakenSeat({ seat }: { readonly seat: SeatView }) {
  const { name, color, connected } = seat;
  const remark = remarkOn(seat, messages.value);
  return (
    <li>
      <Token color={color} isFaded={!connected} />
      <div style={{ '--letters': name.length }}>
        <strong>{name}</strong>
        {remark && <span>{remark}</span>}
      </div>
    </li>
  );
}

function VacantSeat() {
  return (
    <li class="vacant">
      <i />
    </li>
  );
}

export function SeatList({ seats }: SeatListProps) {
  const positions = Array.from({ length: MAXIMUM_PLAYERS }, (_, position) => position);
  return (
    <ol class="glass">
      {positions.map((position) => {
        const seat = seats[position];
        return seat ? <TakenSeat key={seat.id} seat={seat} /> : <VacantSeat key={position} />;
      })}
    </ol>
  );
}
