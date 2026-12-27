import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { Presence } from '../../../shared/ui/presence.tsx';
import type { BoardView, Roller } from '../../view/board-view.ts';
import './roll-off-panel.css';

export interface RollOffPanelProps {
  readonly view: BoardView;
}

function RollerPlate({ name, color, state, value }: Roller) {
  return (
    <li class={classNames('plate', state)} style={armyStyle(color)}>
      <strong>{name}</strong>
      <b>{value ?? ''}</b>
    </li>
  );
}

export function RollOffPanel({ view }: RollOffPanelProps) {
  return (
    <Presence value={view.rollOff.value}>
      {({ title, rollers }, isLeaving) => {
        const text = title(messages.value);
        return (
          <div class={classNames('roll-off glass', isLeaving && 'leaving')}>
            <h2 key={text}>{text}</h2>
            <ol style={{ '--players': rollers.length }}>
              {rollers.map((roller) => (
                <RollerPlate key={roller.id} {...roller} />
              ))}
            </ol>
          </div>
        );
      }}
    </Presence>
  );
}
