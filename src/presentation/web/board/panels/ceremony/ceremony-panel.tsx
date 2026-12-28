import type { ServerClock } from '../../../shared/network/server-clock.ts';
import type { BoardView } from '../../view/board-view.ts';
import { AwardsList } from './awards-list.tsx';
import './ceremony-panel.css';
import { ChampionPlate } from './champion-plate.tsx';
import { NextMatch } from './next-match.tsx';
import { StandingsList } from './standings-list.tsx';
import { useAct } from './use-act.ts';

const OBJECTIVE_ACT = 1;
const STANDINGS_ACT = 2;
const AWARDS_ACT = 3;

export interface CeremonyPanelProps {
  readonly view: BoardView;
  readonly clock: ServerClock;
}

export function CeremonyPanel({ view, clock }: CeremonyPanelProps) {
  const act = useAct();
  const ceremony = view.ceremony.value;
  const players = view.players.value;
  if (!ceremony || !players.length) return null;
  const { standings, awards, endsAt } = ceremony;
  return (
    <div class="ceremony">
      <ChampionPlate ceremony={ceremony} players={players} isObjectiveRevealed={act >= OBJECTIVE_ACT} />
      <div class="results">
        {act >= STANDINGS_ACT && <StandingsList standings={standings} players={players} />}
        {act >= AWARDS_ACT && awards.length > 0 && <AwardsList awards={awards} players={players} />}
      </div>
      {act >= OBJECTIVE_ACT && (
        <NextMatch seats={view.room.value?.seats ?? []} invite={view.invite.value} startsAt={endsAt} clock={clock} />
      )}
    </div>
  );
}
