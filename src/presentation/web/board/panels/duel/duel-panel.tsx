import { messages } from '../../../shared/i18n/i18n.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { Presence } from '../../../shared/ui/presence.tsx';
import type { BoardView } from '../../view/board-view.ts';
import './duel-panel.css';
import { DuelSidePanel } from './duel-side-panel.tsx';

export interface DuelPanelProps {
  readonly view: BoardView;
}

export function DuelPanel({ view }: DuelPanelProps) {
  return (
    <Presence value={view.duel.value}>
      {({ key, attack, defense, notice }, isLeaving) => {
        const text = notice?.(messages.value);
        return (
          <div key={key} class={classNames('duel', isLeaving && 'leaving')}>
            <div class="glass field">
              <DuelSidePanel side={attack} role="attack" />
              <DuelSidePanel side={defense} role="defense" />
            </div>
            {text && (
              <p key={text} class="glass outcome">
                {text}
              </p>
            )}
          </div>
        );
      }}
    </Presence>
  );
}
