import type { PlayerView } from '#application/contracts/match-view.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { sentenceCase } from '../../../shared/i18n/sentence-case.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { ArmyIcon } from '../../../shared/ui/icons/army-icon.tsx';
import { CardIcon } from '../../../shared/ui/icons/card-icon.tsx';
import { TerritoryIcon } from '../../../shared/ui/icons/territory-icon.tsx';
import { Token } from '../../../shared/ui/token.tsx';
import { AnimatedNumber } from '../animated-number.tsx';
import './player-score.css';

export interface PlayerScoreProps {
  readonly player: PlayerView;
  readonly status: string | null;
}

const LETTERS_TAKEN_BY_REMARK = 4;

export function PlayerScore({ player, status }: PlayerScoreProps) {
  const { name, color, eliminated, deserted, connected, territories, armies, cards } = player;
  const { board, lobby, world } = messages.value;
  const absence = deserted ? board.scoreboard.left : lobby.offline;
  const remark = !eliminated && (deserted || !connected) ? absence : null;
  const letters = name.length + (remark ? LETTERS_TAKEN_BY_REMARK : 0);
  return (
    <div class={classNames('player', status && 'current')} style={{ ...armyStyle(color), '--letters': letters }}>
      <div class="who">
        <Token color={color} isFaded={eliminated || deserted || !connected} />
        <strong>{name}</strong>
        {remark && <em>{remark}</em>}
        {status && <span>{status}</span>}
      </div>
      {eliminated ? (
        <p class="counts">{sentenceCase(world.offMap)}</p>
      ) : (
        <p class="counts">
          <TerritoryIcon />
          <AnimatedNumber value={territories} />
          <ArmyIcon />
          <AnimatedNumber value={armies} />
          <CardIcon />
          <AnimatedNumber value={cards} />
        </p>
      )}
    </div>
  );
}
