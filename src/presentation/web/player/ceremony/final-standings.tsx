import type { CeremonyStanding } from '#application/contracts/ceremony-view.ts';
import { describeObjective } from '../../shared/i18n/describe-objective.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { Token } from '../../shared/ui/token.tsx';
import '../lobby/people-list.css';
import { useSession } from '../session/session-context.ts';
import './final-standings.css';

export interface FinalStandingsProps {
  readonly standings: readonly CeremonyStanding[];
}

export function FinalStandings({ standings }: FinalStandingsProps) {
  const { table } = useSession();
  const { ceremony, world } = messages.value;
  const { players } = table.match!;
  return (
    <ol class="people final-standings">
      {standings.map(({ player: id, territories, objective }, position) => {
        const { name, color } = table.playerOf(id);
        return (
          <li key={id}>
            <b>{ceremony.place(position + 1)}</b>
            <Token color={color} isFaded={!territories} />
            <div>
              <strong>{name}</strong>
              <span>{describeObjective(objective.id, id, players)}</span>
            </div>
            <span>{territories || world.offMap}</span>
          </li>
        );
      })}
    </ol>
  );
}
