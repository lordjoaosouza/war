import { CONTINENT_BONUS, CONTINENT_IDS } from '#domain/board/continents.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import './continent-bonus-list.css';

export function ContinentBonusList() {
  return (
    <ul class="bonus">
      {CONTINENT_IDS.map((id) => (
        <li key={id}>
          {messages.value.world.continent(id)} <b>+{CONTINENT_BONUS[id]}</b>
        </li>
      ))}
    </ul>
  );
}
