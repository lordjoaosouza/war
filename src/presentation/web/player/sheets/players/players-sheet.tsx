import { messages } from '../../../shared/i18n/i18n.ts';
import { useSession } from '../../session/session-context.ts';
import { Sheet } from '../sheet.tsx';
import { ContinentBonusList } from './continent-bonus-list.tsx';
import { MatchMenu } from './match-menu.tsx';
import { PlayersTable } from './players-table.tsx';

export function PlayersSheet() {
  const { table } = useSession();
  const { playersSheet } = messages.value.player;
  const match = table.match!;
  const canLeave = table.self !== null && !table.self.eliminated && match.phase !== 'finished';
  return (
    <Sheet title={playersSheet.title} footer={<MatchMenu canLeave={canLeave} />}>
      <PlayersTable match={match} />
      <p class="small-print">{playersSheet.standing(match.round, match.nextTradeValue)}</p>
      <h3>{playersSheet.continentBonus}</h3>
      <ContinentBonusList />
    </Sheet>
  );
}
