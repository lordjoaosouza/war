import type { ArmyColor } from '#domain/army/army-color.ts';
import { armyStyle } from '../../shared/theme/army-palette.ts';
import { classNames } from '../../shared/ui/class-names.ts';
import { FittedLine, type FittedLineProps } from '../../shared/ui/fitted-line.tsx';
import './announcement.css';

export interface AnnouncementProps {
  readonly color: ArmyColor | null;
  readonly lines: readonly FittedLineProps[];
}

export function Announcement({ color, lines }: AnnouncementProps) {
  return (
    <div class={classNames('announcement', color ? 'plate' : 'glass')} style={armyStyle(color)}>
      {lines.map((line) => (
        <FittedLine key={line.text} {...line} />
      ))}
    </div>
  );
}
