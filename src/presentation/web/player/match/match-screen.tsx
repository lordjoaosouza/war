import type { MatchView } from '#application/contracts/match-view.ts';
import { armyStyle } from '../../shared/theme/army-palette.ts';
import { useMediaQuery } from '../../shared/ui/use-media-query.ts';
import { useSession } from '../session/session-context.ts';
import { IdentityBar } from './identity-bar.tsx';
import { MatchMap } from './map/match-map.tsx';
import './match-screen.css';
import { TurnPanel } from './panel/turn-panel.tsx';
import { Tabs } from './tabs.tsx';
import { YourTurn } from './your-turn.tsx';

const LYING_DOWN = '(orientation: landscape) and (max-height: 520px)';

export interface MatchScreenProps {
  readonly match: MatchView;
}

export function MatchScreen({ match }: MatchScreenProps) {
  const self = useSession().table.self!;
  const isLyingDown = useMediaQuery(LYING_DOWN);
  return (
    <main class="game" style={armyStyle(self.color)}>
      <MatchMap />
      <IdentityBar match={match} self={self} />
      <div class="bottom glass">
        <TurnPanel match={match} />
        {!isLyingDown && <Tabs />}
      </div>
      {isLyingDown && <Tabs class="glass" />}
      <YourTurn color={self.color} />
    </main>
  );
}
