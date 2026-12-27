import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { useSession } from '../../session/session-context.ts';
import './news-list.css';

const ITEMS_SHOWN = 3;

export function NewsList() {
  const { news } = useSession();
  return (
    <ul class="news">
      {news.items.value.slice(0, ITEMS_SHOWN).map(({ number, text, color }) => (
        <li key={number} style={armyStyle(color)}>
          {text(messages.value)}
        </li>
      ))}
    </ul>
  );
}
