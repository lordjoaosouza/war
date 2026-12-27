import type { SeatView } from '#application/contracts/room-view.ts';
import { MAXIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { Token } from '../../../shared/ui/token.tsx';
import './seat-list.css';

export interface SeatListProps {
  readonly seats: readonly SeatView[];
}

function TakenSeat({ name, color, connected, isHost }: SeatView) {
  const { lobby } = messages.value;
  return (
    <li>
      <Token color={color} isFaded={!connected} />
      <div style={{ '--letters': name.length }}>
        <strong>{name}</strong>
        {!connected && <span>{lobby.offline}</span>}
        {connected && isHost && <span>{lobby.host}</span>}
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
        return seat ? <TakenSeat key={seat.id} {...seat} /> : <VacantSeat key={position} />;
      })}
    </ol>
  );
}
