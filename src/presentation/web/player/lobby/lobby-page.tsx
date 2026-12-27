import type { LobbyRoomView, SeatView } from '#application/contracts/room-view.ts';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { MAXIMUM_PLAYERS, MINIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import type { WebMessages } from '../../../i18n/messages/web-messages.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { MenuBar } from '../bar/menu-bar.tsx';
import { FormNotice } from '../notices/form-notice.tsx';
import { useSession } from '../session/session-context.ts';
import { ColorPicker } from './color-picker.tsx';
import { InviteButton } from './invite-button.tsx';
import { JoinForm } from './join-form.tsx';
import { Page } from './page.tsx';
import { PeopleList } from './people-list.tsx';
import { rememberColor } from './remembered-identity.ts';

export interface LobbyPageProps {
  readonly room: LobbyRoomView;
}

interface SeatedLobbyProps extends LobbyPageProps {
  readonly own: SeatView;
}

const hostOf = ({ seats }: LobbyRoomView): SeatView | undefined => seats.find(({ isHost }) => isHost);

function welcome(room: LobbyRoomView, { playerLobby }: WebMessages): string {
  const host = hostOf(room);
  return host
    ? playerLobby.hostAndSeats(host.name, room.seats.length, MAXIMUM_PLAYERS)
    : playerLobby.firstToArrive;
}

function whatHappensNext(room: LobbyRoomView, own: SeatView, { playerLobby, lobby }: WebMessages): string {
  if (!own.isHost) return playerLobby.waitingForHost(hostOf(room)?.name ?? null);
  const missing = MINIMUM_PLAYERS - room.seats.length;
  return `${playerLobby.youAreHost} ${missing > 0 ? lobby.waitingForPlayers(missing) : playerLobby.startWhenReady}`;
}

function NewcomerLobby({ room }: LobbyPageProps) {
  const { seats } = room;
  return (
    <Page lead={welcome(room, messages.value)}>
      <section class="glass block">
        <JoinForm seats={seats} submitLabel={messages.value.playerLobby.joinRoom} />
      </section>
      {seats.length > 0 && (
        <section class="glass block">
          <PeopleList seats={seats} />
        </section>
      )}
      <MenuBar class="glass" />
    </Page>
  );
}

function StartButton({ seats }: LobbyRoomView) {
  const { connection } = useSession();
  return (
    <button
      type="button"
      class="button primary wide tall"
      disabled={seats.length < MINIMUM_PLAYERS}
      onClick={() => connection.send({ type: 'start' })}
    >
      {messages.value.playerLobby.startMatch}
    </button>
  );
}

function SeatedLobby({ room, own }: SeatedLobbyProps) {
  const { connection, snapshot } = useSession();
  const chooseColor = (color: ArmyColor): void => {
    rememberColor(color);
    connection.send({ type: 'changeColor', color });
  };
  return (
    <Page color={own.color} lead={whatHappensNext(room, own, messages.value)}>
      <section class="glass block">
        <PeopleList seats={room.seats} selfId={own.id} />
        {own.isHost && <StartButton {...room} />}
        <InviteButton address={snapshot.value?.invite ?? null} />
      </section>
      <section class="glass block">
        <h2>{messages.value.playerLobby.yourColor}</h2>
        <ColorPicker seats={room.seats} selected={own.color} selfId={own.id} onChoose={chooseColor} />
        <FormNotice />
      </section>
      <MenuBar class="glass" onLeave={() => connection.send({ type: 'leave' })} />
    </Page>
  );
}

export function LobbyPage({ room }: LobbyPageProps) {
  const selfId = useSession().snapshot.value?.self.player;
  const own = room.seats.find(({ id }) => id === selfId);
  return own ? <SeatedLobby room={room} own={own} /> : <NewcomerLobby room={room} />;
}
