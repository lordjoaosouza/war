import type { Invite } from '#application/contracts/invite.ts';
import type { SeatView } from '#application/contracts/room-view.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import type { ServerClock } from '../../../shared/network/server-clock.ts';
import { hostOf } from '../../../shared/room/seats.ts';
import { Countdown } from '../../../shared/ui/countdown.tsx';
import { Token } from '../../../shared/ui/token.tsx';
import { InviteCode } from '../lobby/invite-code.tsx';
import './next-room.css';

export interface NextRoomProps {
  readonly seats: readonly SeatView[];
  readonly invite: Invite;
  readonly opensAt: number;
  readonly clock: ServerClock;
}

export function NextRoom({ seats, invite, opensAt, clock }: NextRoomProps) {
  const { ceremony, lobby } = messages.value;
  const { nextRoom } = ceremony;
  return (
    <footer class="glass">
      {invite.address && <InviteCode address={invite.address} />}
      <div class="next-room">
        <p class="deadline">
          {nextRoom.opensIn}{' '}
          <b>
            <Countdown until={opensAt} clock={clock} />
          </b>
        </p>
        <p>{hostOf(seats) ? nextRoom.alreadyIn : nextRoom.firstIsHost}</p>
        <ol>
          {seats.map(({ id, name, color, isHost }) => (
            <li key={id}>
              <Token color={color} />
              {name}
              {isHost && <small>{lobby.host}</small>}
            </li>
          ))}
        </ol>
      </div>
    </footer>
  );
}
