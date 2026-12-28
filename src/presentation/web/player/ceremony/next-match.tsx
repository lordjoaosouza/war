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
  const { nextMatch } = messages.value.ceremony;
  const { hasNextSeat, isHost } = snapshot.value!.self;
  const host = hostOf(seats);
  return (
    <section class="glass block">
      <h2>
        {nextMatch.startsIn} <Countdown until={startsAt} clock={connection.clock} />
      </h2>
      {hasNextSeat ? (
        <p>{isHost || !host ? nextMatch.youAreHost : nextMatch.waitForHost(host.name)}</p>
      ) : (
        <>
          <p>{host ? nextMatch.hostAlreadyIn(host.name) : nextMatch.firstIsHost}</p>
          <JoinForm seats={seats} submitLabel={nextMatch.join} previous={table.self} />
        </>
      )}
      {seats.length > 0 && <PeopleList seats={seats} />}
    </section>
  );
}
