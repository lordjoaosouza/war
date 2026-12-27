import type { LobbyRoomView } from '#application/contracts/room-view.ts';
import { MINIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import type { WebMessages } from '../../../../i18n/messages/web-messages.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { computersIn, hostOf } from '../../../shared/room/seats.ts';
import { Logo } from '../../../shared/ui/logo.tsx';
import { InviteCode } from './invite-code.tsx';
import './lobby-panel.css';
import { SeatList } from './seat-list.tsx';

export interface LobbyPanelProps {
  readonly room: LobbyRoomView;
  readonly invite: string | null;
}

function hintFor({ seats, computerLevel }: LobbyRoomView, { lobby, boardLobby, computer }: WebMessages): string {
  const host = hostOf(seats);
  if (!host) return boardLobby.firstIsHost;
  const missing = MINIMUM_PLAYERS - seats.length;
  const hint = missing > 0 ? lobby.waitingForPlayers(missing) : boardLobby.hostCanStart(host.name);
  return computersIn(seats).length ? `${hint} ${computer.playsAt(computerLevel)}` : hint;
}

export function LobbyPanel({ room, invite }: LobbyPanelProps) {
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
        <p class="hint">{hintFor(room, messages.value)}</p>
        <SeatList seats={room.seats} />
      </div>
      <aside class="glass">
        <h2>{boardLobby.howToJoin}</h2>
        <InviteCode address={invite} />
      </aside>
    </div>
  );
}
