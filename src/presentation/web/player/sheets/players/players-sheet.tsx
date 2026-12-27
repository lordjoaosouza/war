import { messages } from '../../../shared/i18n/i18n.ts';
import { LanguageToggle } from '../../../shared/i18n/language-toggle.tsx';
import { useSession } from '../../session/session-context.ts';
import { Sheet } from '../sheet.tsx';
import { ContinentBonusList } from './continent-bonus-list.tsx';
import { Departure } from './departure.tsx';
import { PlayersTable } from './players-table.tsx';

export function PlayersSheet() {
  const session = useSession();
  const { table } = session;
  const { player, rulebook } = messages.value;
  const { playersSheet } = player;
  const match = table.match!;
  const canLeave = table.self !== null && !table.self.eliminated && match.phase !== 'finished';
  return (
    <Sheet title={playersSheet.title(match.round)}>
      <PlayersTable match={match} />
      <p class="small-print">{playersSheet.nextTrade(match.nextTradeValue)}</p>
      <h3>{playersSheet.continentBonus}</h3>
      <ContinentBonusList />
      <button type="button" class="button wide" onClick={() => session.openSheet('rules')}>
        {rulebook.title}
      </button>
      <LanguageToggle class="button wide" />
      {canLeave && <Departure />}
    </Sheet>
  );
}
