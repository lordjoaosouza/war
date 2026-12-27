import { armyStyle } from '../../shared/theme/army-palette.ts';
import './surfaces-section.css';

export function SurfacesSection() {
  return (
    <section class="surfaces" style={armyStyle('blue')}>
      <div class="plate">
        <h2>Plate</h2>
        <p>Whose turn it is, who attacks, who won.</p>
      </div>
      <div class="glass">
        <h2>Glass</h2>
        <p>Where people read. It has no color: it darkens the map just enough for white text.</p>
      </div>
      <div class="paper">
        <h2>Paper</h2>
        <p>What was just said, the secret once revealed and the field where people type.</p>
      </div>
    </section>
  );
}
