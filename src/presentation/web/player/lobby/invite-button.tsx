import { useState } from 'preact/hooks';
import { messages } from '../../shared/i18n/i18n.ts';
import { shareInvite } from './share-invite.ts';

const CONFIRMATION_MS = 2500;

export interface InviteButtonProps {
  readonly address: string | null;
}

export function InviteButton({ address }: InviteButtonProps) {
  const [isCopied, setCopied] = useState(false);
  const { playerLobby, screen } = messages.value;
  if (!address) return null;
  const invite = async (): Promise<void> => {
    if ((await shareInvite(screen.invitation, address)) !== 'copied') return;
    setCopied(true);
    setTimeout(() => setCopied(false), CONFIRMATION_MS);
  };
  return (
    <button type="button" class="button wide" onClick={invite}>
      {isCopied ? playerLobby.linkCopied : playerLobby.invite}
    </button>
  );
}
