import type { ComponentType } from 'preact';
import type { MatchView } from '#application/contracts/match-view.ts';
import type { Phase } from '#domain/match/match.ts';
import { useSession } from '../../session/session-context.ts';
import { AttackPanel } from './attack-panel.tsx';
import { FortificationPanel } from './fortification-panel.tsx';
import { OccupationPanel } from './occupation-panel.tsx';
import { ReinforcementPanel } from './reinforcement-panel.tsx';
import './turn-panel.css';
import { TurnSteps } from './turn-steps.tsx';
import { WaitingPanel } from './waiting-panel.tsx';

export interface TurnPanelProps {
  readonly match: MatchView;
}

const PANEL_BY_PHASE: Readonly<Record<Phase, ComponentType<TurnPanelProps>>> = {
  reinforcement: ReinforcementPanel,
  attack: AttackPanel,
  occupation: ({ match }) => <OccupationPanel occupation={match.occupation!} />,
  fortification: FortificationPanel,
  finished: WaitingPanel,
};

function OwnTurn({ match }: TurnPanelProps) {
  const PhasePanel = PANEL_BY_PHASE[match.phase];
  return (
    <>
      <TurnSteps phase={match.phase} />
      <PhasePanel match={match} />
    </>
  );
}

export function TurnPanel({ match }: TurnPanelProps) {
  const { table } = useSession();
  return (
    <section class="panel" aria-live="polite">
      {table.isOwnTurn ? <OwnTurn match={match} /> : <WaitingPanel match={match} />}
    </section>
  );
}
