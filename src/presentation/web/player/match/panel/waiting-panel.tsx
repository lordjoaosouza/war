import type { MatchView, PlayerView } from '#application/contracts/match-view.ts';
import type { AbsenceView } from '#application/contracts/room-view.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { Countdown } from '../../../shared/ui/countdown.tsx';
import { Token } from '../../../shared/ui/token.tsx';
import { useSession } from '../../session/session-context.ts';
import { BattleReport } from './battle-report.tsx';
import { NewsList } from './news-list.tsx';
import { playersBefore } from './players-before.ts';
import './waiting-panel.css';

export interface WaitingPanelProps {
  readonly match: MatchView;
}

interface AbsenceHintProps {
  readonly name: string;
  readonly absence: AbsenceView;
}

function AbsenceHint({ name, absence }: AbsenceHintProps) {
  const { connection } = useSession();
  const { waiting } = messages.value.turn;
  return (
    <p class="hint">
      <strong>{waiting.droppedOut(name)}</strong> {waiting.turnPassesIn}{' '}
      <strong aria-live="off">
        <Countdown until={absence.passesAt} clock={connection.clock} />
      </strong>
    </p>
  );
}

function ownSituation(match: MatchView, self: PlayerView | null): string {
  const { waiting } = messages.value.turn;
  if (!self || match.phase === 'finished') return '';
  if (self.eliminated) return waiting.eliminated;
  const names = playersBefore(match, self.id);
  return names.length ? waiting.playingBefore(names) : waiting.youAreNext;
}

export function WaitingPanel({ match }: WaitingPanelProps) {
  const { snapshot, table, scene } = useSession();
  const { waiting } = messages.value.turn;
  const { currentPlayer, phase } = match;
  const { name, color } = table.playerOf(currentPlayer);
  const room = snapshot.value!.room;
  const absence = room.stage === 'match' ? room.absence : null;
  const battle = scene.rollingBattle.value ?? (absence ? null : scene.lastBattle.value);
  return (
    <>
      <h2 class="turn-title">
        <Token color={color} isFaded={absence !== null} />
        {phase === 'finished' ? waiting.won(table.describe(currentPlayer)) : waiting.turnOf(name)}
      </h2>
      {battle ? (
        <BattleReport battle={battle} />
      ) : (
        <>
          {absence ? <AbsenceHint name={name} absence={absence} /> : <p class="hint">{waiting.doing(phase)}</p>}
          <NewsList />
        </>
      )}
      <p class="footnote">{ownSituation(match, table.self)}</p>
    </>
  );
}
