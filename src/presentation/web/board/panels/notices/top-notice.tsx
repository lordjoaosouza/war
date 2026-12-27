import { messages } from '../../../shared/i18n/i18n.ts';
import type { ServerConnection } from '../../../shared/network/server-connection.ts';
import type { BoardView } from '../../view/board-view.ts';
import { AbsenceNotice } from './absence-notice.tsx';
import './top-notice.css';

export interface TopNoticeProps {
  readonly view: BoardView;
  readonly connection: ServerConnection;
}

export function TopNotice({ view, connection }: TopNoticeProps) {
  if (connection.status.value !== 'dropped') return <AbsenceNotice view={view} clock={connection.clock} />;
  return <p class="paper top-notice">{messages.value.board.connectionLost}</p>;
}
