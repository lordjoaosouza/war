import { messages } from '../../../shared/i18n/i18n.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { Presence } from '../../../shared/ui/presence.tsx';
import { Token } from '../../../shared/ui/token.tsx';
import type { BoardView } from '../../view/board-view.ts';
import './narration-line.css';

export interface NarrationLineProps {
  readonly view: BoardView;
}

export function NarrationLine({ view }: NarrationLineProps) {
  const isCovered = Boolean(
    view.duel.value || view.announcement.value || view.rollOff.value || view.trade.value,
  );
  return (
    <Presence value={isCovered ? null : view.narration.value}>
      {({ number, color, text }, isLeaving) => (
        <p key={number} class={classNames('glass narration', isLeaving && 'leaving')}>
          {color && <Token color={color} />}
          {text(messages.value)}
        </p>
      )}
    </Presence>
  );
}
