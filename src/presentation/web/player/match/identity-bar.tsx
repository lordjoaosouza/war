import type { MatchView, PlayerView } from '#application/contracts/match-view.ts';
import type { WebMessages } from '../../../i18n/messages/web-messages.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { sentenceCase } from '../../shared/i18n/sentence-case.ts';
import { ArmyIcon } from '../../shared/ui/icons/army-icon.tsx';
import { TerritoryIcon } from '../../shared/ui/icons/territory-icon.tsx';
import { MatchNotice } from '../notices/match-notice.tsx';
import type { MatchTable } from '../session/match-table.ts';
import { useSession } from '../session/session-context.ts';
import './identity-bar.css';

export interface IdentityBarProps {
  readonly match: MatchView;
  readonly self: PlayerView;
}

function situation(
  { phase, currentPlayer }: MatchView,
  table: MatchTable,
  { player, turn, world }: WebMessages,
): string {
  if (phase === 'finished') return player.status.matchOver;
  if (table.self!.eliminated) return world.offMap;
  return table.isOwnTurn ? player.status.yourTurn(phase) : turn.waiting.turnOf(table.nameOf(currentPlayer));
}

export function IdentityBar({ match, self }: IdentityBarProps) {
  const { table, sheet } = useSession();
  const { name, territories, armies } = self;
  return (
    <header class="identity plate">
      <div class="self-bar">
        <div>
          <strong style={{ '--letters': name.length }}>{name}</strong>
          <span>{sentenceCase(situation(match, table, messages.value))}</span>
        </div>
        <b>
          <TerritoryIcon />
          {territories}
        </b>
        <b>
          <ArmyIcon />
          {armies}
        </b>
      </div>
      {!sheet.value && <MatchNotice />}
    </header>
  );
}
