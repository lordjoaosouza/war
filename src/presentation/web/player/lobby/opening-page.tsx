import { messages } from '../../shared/i18n/i18n.ts';
import { armyStyle } from '../../shared/theme/army-palette.ts';
import { Announcement } from '../announcement/announcement.tsx';
import type { OpeningScene } from '../session/live-scene.ts';
import { useSession } from '../session/session-context.ts';
import './opening-page.css';
import './page.css';

export interface OpeningPageProps {
  readonly scene: OpeningScene;
}

export function OpeningPage({ scene }: OpeningPageProps) {
  const { opening } = messages.value.player;
  const { room, self } = useSession().snapshot.value!;
  const color = room.seats.find(({ id }) => id === self.player)?.color ?? null;
  return (
    <main class="page opening" style={armyStyle(color)}>
      <Announcement
        color={color}
        lines={[
          { text: opening.lookAt, sizeRem: 3.4 },
          { text: opening.theBoard, sizeRem: 4.6 },
        ]}
      />
      <p class="glass caption">{opening[scene]}</p>
    </main>
  );
}
