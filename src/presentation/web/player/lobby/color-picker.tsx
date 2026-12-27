import type { SeatView } from '#application/contracts/room-view.ts';
import { ARMY_COLORS, type ArmyColor } from '#domain/army/army-color.ts';
import type { PlayerId } from '#domain/match/match.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { Token } from '../../shared/ui/token.tsx';
import './color-picker.css';

export interface ColorPickerProps {
  readonly people: readonly SeatView[];
  readonly selected: ArmyColor | null;
  readonly selfId?: PlayerId | null;
  readonly onChoose: (color: ArmyColor) => void;
}

export function ColorPicker({ people, selected, selfId = null, onChoose }: ColorPickerProps) {
  const { joinForm, world } = messages.value;
  return (
    <div class="color-picker" role="radiogroup" aria-label={joinForm.armyColor}>
      {ARMY_COLORS.map((color) => {
        const owner = people.find((person) => person.color === color && person.id !== selfId);
        const colorName = world.color(color);
        const caption = owner?.name ?? colorName;
        return (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={selected === color}
            aria-label={owner ? joinForm.takenColor(colorName, owner.name) : colorName}
            disabled={owner !== undefined}
            onClick={() => onChoose(color)}
          >
            <Token color={color} isFaded={owner !== undefined} />
            <span style={{ '--letters': caption.length }}>{caption}</span>
          </button>
        );
      })}
    </div>
  );
}
