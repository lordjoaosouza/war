import type { SeatView } from '#application/contracts/room-view.ts';
import { MINIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import type { WebMessages } from '../../../../i18n/messages/web-messages.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { Logo } from '../../../shared/ui/logo.tsx';
import type { BoardView } from '../../view/board-view.ts';
import { InviteCode } from './invite-code.tsx';
import './lobby-panel.css';
import { SeatList } from './seat-list.tsx';

export interface LobbyPanelProps {
  readonly view: BoardView;
}

function hintFor(seats: readonly SeatView[], { lobby, boardLobby }: WebMessages): string {
  if (!seats.length) return boardLobby.firstIsHost;
  const missing = MINIMUM_PLAYERS - seats.length;
  if (missing > 0) return lobby.waitingForPlayers(missing);
  const host = seats.find(({ isHost }) => isHost) ?? seats[0];
  return boardLobby.hostCanStart(host.name);
}

export function LobbyPanel({ view }: LobbyPanelProps) {
  const seats = view.room.value?.seats ?? [];
  const { screen, boardLobby } = messages.value;
  return (
    <div class="lobby">
      <header>
        <h1>
          <Logo />
        </h1>
        <p>{screen.tagline}</p>
      </header>
      <div class="seats">
        <p class="hint">{hintFor(seats, messages.value)}</p>
        <SeatList seats={seats} />
      </div>
      <aside class="glass">
        <h2>{boardLobby.howToJoin}</h2>
        <InviteCode address={view.invite.value} />
      </aside>
    </div>
  );
}
