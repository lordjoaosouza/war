import { useEffect, useMemo } from 'preact/hooks';
import { messages } from '../shared/i18n/i18n.ts';
import { CeremonyPage } from './ceremony/ceremony-page.tsx';
import { LateArrivalPage } from './lobby/late-arrival-page.tsx';
import { LobbyPage } from './lobby/lobby-page.tsx';
import { OpeningPage } from './lobby/opening-page.tsx';
import { openPlayerMap } from './map/player-map-store.ts';
import { MatchScreen } from './match/match-screen.tsx';
import { OfflineNotice } from './notices/offline-notice.tsx';
import './player-screen.css';
import { PlayerSession } from './session/player-session.ts';
import { SessionContext, useSession } from './session/session-context.ts';
import { Sheets } from './sheets/sheets.tsx';
import { useWakeLock } from './use-wake-lock.ts';

function Joining() {
  const { connection } = useSession();
  const { serverSilent, joining } = messages.value.player;
  return <p class="joining">{connection.status.value === 'dropped' ? serverSilent : joining}</p>;
}

function CurrentPage() {
  const { snapshot, scene } = useSession();
  const { room, self } = snapshot.value!;
  if (scene.opening.value) return <OpeningPage scene={scene.opening.value} />;
  if (room.stage === 'lobby') return <LobbyPage room={room} />;
  if (room.stage === 'ceremony') return <CeremonyPage room={room} />;
  return self.player ? <MatchScreen match={room.match} /> : <LateArrivalPage match={room.match} />;
}

function ConnectedScreen() {
  const { snapshot, scene } = useSession();
  const { room, self } = snapshot.value!;
  const hasSeat = self.player !== null;
  const isInMatch = room.stage === 'match' && hasSeat;
  const isPlaying = isInMatch && !scene.opening.value;
  useWakeLock(isInMatch);
  useEffect(() => {
    if (hasSeat) void openPlayerMap();
  }, [hasSeat]);
  return (
    <>
      {!isPlaying && <OfflineNotice />}
      <CurrentPage />
      <Sheets />
    </>
  );
}

export function PlayerScreen() {
  const session = useMemo(() => new PlayerSession(), []);
  useEffect(() => {
    document.title = 'War';
    return () => session.dispose();
  }, [session]);
  return (
    <SessionContext.Provider value={session}>
      {session.snapshot.value ? <ConnectedScreen /> : <Joining />}
    </SessionContext.Provider>
  );
}
