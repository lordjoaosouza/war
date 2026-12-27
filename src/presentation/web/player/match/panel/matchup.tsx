import type { ArmyColor } from '#domain/army/army-color.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import './matchup.css';
import { SmallDie, type DieState } from './small-die.tsx';

export interface MatchupSide {
  readonly territory: TerritoryId;
  readonly color: ArmyColor;
  readonly armies: number;
  readonly dice: readonly DieState[];
}

export interface MatchupProps {
  readonly attack: MatchupSide;
  readonly defense: MatchupSide;
}

function Side({ territory, color, armies, dice }: MatchupSide) {
  return (
    <div class="side">
      <span class="band" style={armyStyle(color)}>
        {messages.value.world.territory(territory)} <b>{armies}</b>
      </span>
      <span class="dice-row">
        {dice.map((state, position) => (
          <SmallDie key={`${position}-${state.kind}`} color={color} state={state} />
        ))}
      </span>
    </div>
  );
}

export function Matchup({ attack, defense }: MatchupProps) {
  return (
    <div class="matchup">
      <Side {...attack} />
      <i>{messages.value.turn.battle.versus}</i>
      <Side {...defense} />
    </div>
  );
}
