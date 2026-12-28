import { messages } from '../../../shared/i18n/i18n.ts';
import { withoutProtocol } from '../../../shared/ui/without-protocol.ts';
import './invite-code.css';

export interface InviteCodeProps {
  readonly address: string;
}

export function InviteCode({ address }: InviteCodeProps) {
  return (
    <div class="invite">
      <img
        key={address}
        class="qr-code"
        src={`/invite.svg?${encodeURIComponent(address)}`}
        alt={messages.value.boardLobby.codeFor(address)}
      />
      <p class="address">{withoutProtocol(address)}</p>
    </div>
  );
}
