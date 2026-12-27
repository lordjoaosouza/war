import type { Occupation } from '#domain/match/match.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { useSession } from '../../session/session-context.ts';
import { BattleMatchup } from './battle-report.tsx';
import './occupation-panel.css';

export interface OccupationPanelProps {
  readonly occupation: Occupation;
}

export function OccupationPanel({ occupation }: OccupationPanelProps) {
  const session = useSession();
  const { to, minimum, maximum } = occupation;
  const { occupation: texts } = messages.value.turn;
  const lastBattle = session.scene.lastBattle.value;
  const choices = Array.from({ length: maximum - minimum + 1 }, (_, index) => minimum + index);
  return (
    <>
      {lastBattle?.to === to ? (
        <>
          <BattleMatchup battle={lastBattle} />
          <p class="outcome">{texts.conqueredAndHowMany(to)}</p>
        </>
      ) : (
        <>
          <h2>{texts.conquered(to)}</h2>
          <p class="outcome">{texts.howMany}</p>
        </>
      )}
      <div class="entering">
        {choices.map((armies) => (
          <button
            key={armies}
            type="button"
            class="button"
            disabled={session.lock.isClosed.value}
            onClick={() => void session.order({ type: 'occupy', armies })}
          >
            {armies}
          </button>
        ))}
      </div>
    </>
  );
}
