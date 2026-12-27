import type { PlayerView } from '#application/contracts/match-view.ts';
import type { Award } from '#domain/match/results/awards.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { Token } from '../../../shared/ui/token.tsx';
import './awards-list.css';
import { findPlayer } from './find-player.ts';

export interface AwardsListProps {
  readonly awards: readonly Award[];
  readonly players: readonly PlayerView[];
}

export function AwardsList({ awards, players }: AwardsListProps) {
  const texts = messages.value.ceremony.awards;
  return (
    <ul class="awards glass">
      {awards.map((award, position) => {
        const { name, color } = findPlayer(players, award.player);
        return (
          <li key={award.kind} style={{ '--order': position }}>
            <strong>{texts.title(award.kind)}</strong>
            <span class="owner">
              <Token color={color} />
              {name}
            </span>
            <span>{texts.detail(award)}</span>
          </li>
        );
      })}
    </ul>
  );
}
