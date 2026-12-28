import type { ServerConnection } from '../../shared/network/server-connection.ts';
import type { SoundBoard } from '../audio/sound-board.ts';
import type { BoardView } from '../view/board-view.ts';
import { AnnouncementPanel } from './announcement/announcement-panel.tsx';
import { CeremonyPanel } from './ceremony/ceremony-panel.tsx';
import { LobbyPanel } from './lobby/lobby-panel.tsx';
import { MatchPanels } from './match-panels.tsx';
import './motion.css';
import { TopNotice } from './notices/top-notice.tsx';
import { SettingsPanel } from './settings/settings-panel.tsx';

export interface BoardPanelsProps {
  readonly view: BoardView;
  readonly connection: ServerConnection;
  readonly sounds: SoundBoard;
}

export function BoardPanels({ view, connection, sounds }: BoardPanelsProps) {
  const stage = view.stage.value;
  const room = view.room.value;
  return (
    <>
      {stage === 'lobby' && room?.stage === 'lobby' && <LobbyPanel room={room} invite={view.invite.value} />}
      {stage === 'match' && <MatchPanels view={view} />}
      {stage === 'ceremony' && <CeremonyPanel view={view} clock={connection.clock} />}
      <AnnouncementPanel view={view} />
      <TopNotice view={view} connection={connection} />
      <SettingsPanel sound={sounds.switch} />
    </>
  );
}
