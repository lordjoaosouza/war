import { messages } from '../../../shared/i18n/i18n.ts';
import type { ServerClock } from '../../../shared/network/server-clock.ts';
import { Countdown } from '../../../shared/ui/countdown.tsx';
import { Token } from '../../../shared/ui/token.tsx';
import { withoutProtocol } from '../../../shared/ui/without-protocol.ts';
import type { BoardView } from '../../view/board-view.ts';

export interface AbsenceNoticeProps {
  readonly view: BoardView;
  readonly clock: ServerClock;
}

export function AbsenceNotice({ view, clock }: AbsenceNoticeProps) {
  const room = view.room.value;
  const absence = room?.stage === 'match' ? room.absence : null;
  const absent = view.players.value.find(({ id }) => id === absence?.player);
  if (!absence || !absent || view.stage.value !== 'match') return null;
  const { absence: texts } = messages.value.board;
  const { address } = view.invite.value;
  return (
    <p key={absent.id} class="paper top-notice">
      <strong>
        <Token color={absent.color} isFaded />
        {texts.droppedOut(absent.name)}
      </strong>{' '}
      {texts.turnPassesIn}{' '}
      <b>
        <Countdown until={absence.passesAt} clock={clock} />
      </b>
      {address && <span>{texts.returnAt(withoutProtocol(address))}</span>}
    </p>
  );
}
