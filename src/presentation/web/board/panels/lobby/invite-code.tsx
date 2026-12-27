import { messages } from '../../../shared/i18n/i18n.ts';
import { withoutProtocol } from '../../../shared/ui/without-protocol.ts';
import './invite-code.css';

export interface InviteCodeProps {
  readonly address: string | null;
}

export function InviteCode({ address }: InviteCodeProps) {
  const { boardLobby } = messages.value;
  const target = address ?? location.origin;
  return (
    <div class="invite">
      <img
        key={target}
        class="qr-code"
        src={`/invite.svg?${encodeURIComponent(target)}`}
        alt={boardLobby.codeFor(target)}
      />
      <p class="address">{withoutProtocol(target)}</p>
      {!address && <p class="link-off">{boardLobby.publicLinkOff}</p>}
    </div>
  );
}
