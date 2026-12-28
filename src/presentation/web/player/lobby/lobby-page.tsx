import type { LobbyRoomView, SeatView } from '#application/contracts/room-view.ts';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { MAXIMUM_PLAYERS, MINIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import type { WebMessages } from '../../../i18n/messages/web-messages.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { computersIn, hostOf, peopleIn } from '../../shared/room/seats.ts';
import { MenuBar } from '../controls/menu-bar.tsx';
import { FormNotice } from '../notices/form-notice.tsx';
import { useSession } from '../session/session-context.ts';
import { ColorPicker } from './color-picker.tsx';
import { ComputerOpponents } from './computer-opponents.tsx';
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

function welcome({ seats }: LobbyRoomView, { playerLobby }: WebMessages): string {
  const host = hostOf(seats);
  if (!host) return playerLobby.firstToArrive;
  const vacancies = MAXIMUM_PLAYERS - peopleIn(seats).length;
  return [playerLobby.hostIs(host.name), vacancies > 0 && playerLobby.roomFor(vacancies)].filter(Boolean).join(' ');
}

function whatHostDoesNext({ seats }: LobbyRoomView, { playerLobby }: WebMessages): string {
  const missing = MINIMUM_PLAYERS - seats.length;
  const next = missing > 0 ? playerLobby.completeTheTable(missing) : playerLobby.startWhenReady;
  return `${playerLobby.youAreHost} ${next}`;
}

function whatOthersWaitFor({ seats, computerLevel }: LobbyRoomView, { playerLobby, computer }: WebMessages): string {
  const waiting = playerLobby.waitingForHost(hostOf(seats)?.name ?? null);
  return computersIn(seats).length ? `${waiting} ${computer.playsAt(computerLevel)}` : waiting;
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
  const whatHappensNext = own.isHost ? whatHostDoesNext : whatOthersWaitFor;
  return (
    <Page color={own.color} lead={whatHappensNext(room, messages.value)}>
      <section class="glass block">
        <PeopleList seats={room.seats} selfId={own.id} />
        {own.isHost && <StartButton {...room} />}
        <InviteButton address={snapshot.value?.invite.address ?? null} />
      </section>
      {own.isHost && <ComputerOpponents room={room} />}
      <section class="glass block">
        <h2>{messages.value.playerLobby.yourColor}</h2>
        <ColorPicker people={peopleIn(room.seats)} selected={own.color} selfId={own.id} onChoose={chooseColor} />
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
