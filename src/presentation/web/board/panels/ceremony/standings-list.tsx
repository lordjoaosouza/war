import type { CeremonyStanding } from '#application/contracts/ceremony-view.ts';
import type { PlayerView } from '#application/contracts/match-view.ts';
import { describeObjective } from '../../../shared/i18n/describe-objective.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { Token } from '../../../shared/ui/token.tsx';
import { findPlayer } from './find-player.ts';
import './standings-list.css';

export interface StandingsListProps {
  readonly standings: readonly CeremonyStanding[];
  readonly players: readonly PlayerView[];
}

export function StandingsList({ standings, players }: StandingsListProps) {
  const { ceremony, world } = messages.value;
  return (
    <ol class="standings glass">
      {standings.map(({ player: id, territories, objective }, position) => {
        const { name, color } = findPlayer(players, id);
        return (
          <li key={id} style={{ '--order': position }}>
            <b>{ceremony.place(position + 1)}</b>
            <Token color={color} isFaded={!territories} />
            <div class="who">
              <strong>{name}</strong>
              <span>{describeObjective(objective.id, id, players)}</span>
            </div>
            <span class="balance">{territories ? world.territories(territories) : world.offMap}</span>
          </li>
        );
      })}
    </ol>
  );
}
