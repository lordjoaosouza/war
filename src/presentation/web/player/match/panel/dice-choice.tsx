import type { TerritoryId } from '#domain/board/territories.ts';
import { MAXIMUM_DICE } from '#domain/match/match-limits.ts';
import { GUARD_ARMIES } from '#domain/match/turn/fortification.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { useSession } from '../../session/session-context.ts';
import './dice-choice.css';

const DICE_COUNTS = Array.from({ length: MAXIMUM_DICE }, (_, index) => index + 1);

export interface DiceChoiceProps {
  readonly origin: TerritoryId;
  readonly isDisabled: boolean;
}

export function DiceChoice({ origin, isDisabled }: DiceChoiceProps) {
  const { table, selection } = useSession();
  const { attack } = messages.value.turn;
  const available = table.armiesOn(origin) - GUARD_ARMIES;
  return (
    <div class="dice-choice" role="radiogroup" aria-label={attack.diceLabel}>
      {DICE_COUNTS.map((count) => (
        <button
          key={count}
          type="button"
          role="radio"
          aria-checked={selection.dice.value === count}
          disabled={isDisabled || count > available}
          onClick={() => selection.chooseDice(count)}
        >
          {attack.dice(count)}
        </button>
      ))}
    </div>
  );
}
