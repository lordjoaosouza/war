import { ARMY_COLORS } from '#domain/army/army-color.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { ARMY_PALETTE, armyStyle } from '../../shared/theme/army-palette.ts';
import { Token } from '../../shared/ui/token.tsx';
import './armies-section.css';

export function ArmiesSection() {
  return (
    <section class="armies">
      {ARMY_COLORS.map((color) => (
        <div key={color} class="plate" style={armyStyle(color)}>
          <h2>{messages.value.world.color(color)}</h2>
          <p>{ARMY_PALETTE[color].paint}</p>
        </div>
      ))}
      <ul class="glass">
        {ARMY_COLORS.map((color) => (
          <li key={color}>
            <Token color={color} />
            <Token color={color} isFaded />
          </li>
        ))}
        <li class="legend">
          Top row: in the match.
          <br />
          Bottom row: offline or off the map.
        </li>
      </ul>
    </section>
  );
}
