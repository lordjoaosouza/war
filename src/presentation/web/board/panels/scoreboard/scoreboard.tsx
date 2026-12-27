import { messages } from '../../../shared/i18n/i18n.ts';
import type { BoardView } from '../../view/board-view.ts';
import { PlayerScore } from './player-score.tsx';
import './scoreboard.css';
import { turnStatus } from './turn-status.ts';

export interface ScoreboardProps {
  readonly view: BoardView;
}

export function Scoreboard({ view }: ScoreboardProps) {
  const { scoreboard } = messages.value.board;
  const turn = view.turn.value;
  return (
    <section class="scoreboard glass" aria-label={scoreboard.label}>
      <div class="round">
        <strong>{scoreboard.round(view.round.value)}</strong>
        <span>
          {scoreboard.nextTrade} <b>{view.nextTradeValue.value}</b>
        </span>
      </div>
      {view.players.value.map((player) => (
        <PlayerScore
          key={player.id}
          player={player}
          status={turn?.player === player.id ? turnStatus(turn, scoreboard) : null}
        />
      ))}
    </section>
  );
}
