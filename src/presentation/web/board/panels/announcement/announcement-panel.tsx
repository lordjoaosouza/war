import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { FittedLine } from '../../../shared/ui/fitted-line.tsx';
import { Presence } from '../../../shared/ui/presence.tsx';
import type { BoardView } from '../../view/board-view.ts';
import './announcement-panel.css';

export interface AnnouncementPanelProps {
  readonly view: BoardView;
}

export function AnnouncementPanel({ view }: AnnouncementPanelProps) {
  return (
    <Presence value={view.announcement.value}>
      {({ number, color, isLoss, lines, detail }, isLeaving) => (
        <div
          key={number}
          class={classNames('announcement', isLoss && 'loss', isLeaving && 'leaving')}
          style={armyStyle(color)}
        >
          <div class={color && !isLoss ? 'plate' : 'paper'}>
            {lines.map(({ text, sizeRem }, position) => (
              <FittedLine key={position} text={text(messages.value)} sizeRem={sizeRem} />
            ))}
          </div>
          {detail && <p class="glass detail">{detail(messages.value)}</p>}
        </div>
      )}
    </Presence>
  );
}
