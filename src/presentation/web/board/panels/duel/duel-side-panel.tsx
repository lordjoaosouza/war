import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { FittedLine } from '../../../shared/ui/fitted-line.tsx';
import type { DuelRole, DuelSide } from '../../view/board-view.ts';
import { AnimatedNumber } from '../animated-number.tsx';

const NAME_SIZE_REM = 3.7;

export interface DuelSidePanelProps {
  readonly side: DuelSide;
  readonly role: DuelRole;
}

export function DuelSidePanel({ side, role }: DuelSidePanelProps) {
  const { duel } = messages.value.board;
  const { name, color, territory, armies, lost } = side;
  return (
    <div class={`side ${role}`} style={{ ...armyStyle(color), '--letters': String(armies).length }}>
      <AnimatedNumber value={armies} />
      <div class="who">
        <FittedLine text={name} sizeRem={NAME_SIZE_REM} />
        <p>{role === 'attack' ? duel.attacksFrom(territory) : duel.defends(territory)}</p>
      </div>
      {lost > 0 && (
        <b class="loss" key={lost}>
          −{lost}
        </b>
      )}
    </div>
  );
}
