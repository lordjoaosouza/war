import type { CeremonyView } from '#application/contracts/ceremony-view.ts';
import type { PlayerView } from '#application/contracts/match-view.ts';
import type { PlayerId } from '#domain/match/match.ts';
import { describeReplacement, objectiveTitle } from '../../../../i18n/messages/objective-phrases.ts';
import { describeObjective } from '../../../shared/i18n/describe-objective.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { FittedLine } from '../../../shared/ui/fitted-line.tsx';
import './champion-plate.css';
import { findPlayer } from './find-player.ts';

const NAME_SIZE_REM = 10;
const VICTORY_SIZE_REM = 5;

export interface ChampionPlateProps {
  readonly ceremony: CeremonyView;
  readonly players: readonly PlayerView[];
  readonly isObjectiveRevealed: boolean;
}

export function ChampionPlate({ ceremony, players, isObjectiveRevealed }: ChampionPlateProps) {
  const { ceremony: texts, objectives } = messages.value;
  const { reason, standings } = ceremony;
  const [{ player, objective }] = standings;
  const champion = findPlayer(players, player);
  const { id, replacement } = objective;
  const nameOf = (other: PlayerId): string => findPlayer(players, other).name;
  return (
    <div class="champion" style={armyStyle(champion.color)}>
      <div class="plate">
        <FittedLine text={champion.name} sizeRem={NAME_SIZE_REM} />
        <FittedLine text={texts.victory({ name: champion.name, isReader: false }, reason)} sizeRem={VICTORY_SIZE_REM} />
      </div>
      {isObjectiveRevealed && (
        <div class="paper order">
          <strong>
            {texts.objectiveIntroduction(reason)}
            {objectiveTitle(objectives, id)}
          </strong>
          <p>{describeObjective(id, player, players)}</p>
          {replacement && <p>{describeReplacement(objectives, replacement, nameOf)}</p>}
        </div>
      )}
    </div>
  );
}
