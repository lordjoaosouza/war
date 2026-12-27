import { useEffect, useState } from 'preact/hooks';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { Announcement } from '../announcement/announcement.tsx';
import { useSession } from '../session/session-context.ts';
import './your-turn.css';

const ON_SCREEN_MS = 1500;
const SIZE_REM = 5.4;

export interface YourTurnProps {
  readonly color: ArmyColor;
}

export function YourTurn({ color }: YourTurnProps) {
  const { scene, table } = useSession();
  const turn = scene.ownTurns.value;
  const [announcedTurn, setAnnouncedTurn] = useState(turn);
  useEffect(() => {
    if (turn === announcedTurn) return;
    const timer = setTimeout(() => setAnnouncedTurn(turn), ON_SCREEN_MS);
    return () => clearTimeout(timer);
  }, [turn]);
  if (turn === announcedTurn || !table.isOwnTurn) return null;
  return (
    <div key={turn} class="your-turn" aria-hidden="true">
      <Announcement color={color} lines={[{ text: messages.value.player.yourTurn, sizeRem: SIZE_REM }]} />
    </div>
  );
}
