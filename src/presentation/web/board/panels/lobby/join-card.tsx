import type { Invite } from '#application/contracts/invite.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { InviteCode } from './invite-code.tsx';
import './join-card.css';

const DEFAULT_PORT = '80';

export interface JoinCardProps {
  readonly invite: Invite;
}

export function JoinCard({ invite: { reach, address } }: JoinCardProps) {
  const { boardLobby } = messages.value;
  const port = location.port || DEFAULT_PORT;
  if (!address)
    return (
      <aside class="glass join-card">
        <h2>{boardLobby.joinByPhone}</h2>
        <p class="paper">
          {reach === 'network' ? boardLobby.openByAddress(port) : boardLobby.publicLinkOff}
        </p>
        {reach === 'network' && <p>{boardLobby.addressForPhones}</p>}
      </aside>
    );
  return (
    <aside class="glass join-card">
      <h2>{boardLobby.pointTheCamera}</h2>
      <InviteCode address={address} />
      {reach === 'network' && <p>{boardLobby.sameNetwork}</p>}
    </aside>
  );
}
