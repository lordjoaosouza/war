import type { SeatView } from '#application/contracts/room-view.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { hostOf } from '../../shared/room/seats.ts';
import { Countdown } from '../../shared/ui/countdown.tsx';
import { JoinForm } from '../lobby/join-form.tsx';
import { PeopleList } from '../lobby/people-list.tsx';
import { useSession } from '../session/session-context.ts';

export interface NextMatchProps {
  readonly seats: readonly SeatView[];
  readonly startsAt: number;
}

export function NextMatch({ seats, startsAt }: NextMatchProps) {
  const { connection, snapshot, table } = useSession();
  const { ceremony } = messages.value;
  const { hasNextSeat, isHost } = snapshot.value!.self;
  const host = hostOf(seats);
  return (
    <section class="glass block">
      <h2>
        {ceremony.nextMatchIn} <Countdown until={startsAt} clock={connection.clock} />
      </h2>
      {hasNextSeat ? (
        <p>{isHost || !host ? ceremony.youHostNext : ceremony.nextHost(host.name)}</p>
      ) : (
        <>
          <p>{host ? ceremony.hostAlreadyIn(host.name) : ceremony.nextRoom.firstIsHost}</p>
          <JoinForm seats={seats} submitLabel={ceremony.joinNextMatch} previous={table.self} />
        </>
      )}
      {seats.length > 0 && <PeopleList seats={seats} />}
    </section>
  );
}
