import type { TerritoryId } from '#domain/board/territories.ts';
import { MAXIMUM_DICE } from '#domain/match/match-limits.ts';
import { GUARD_ARMIES } from '#domain/match/turn/fortification.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { SegmentedChoice } from '../../controls/segmented-choice.tsx';
import { useSession } from '../../session/session-context.ts';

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
    <SegmentedChoice
      label={attack.diceLabel}
      segments={DICE_COUNTS.map((count) => ({
        value: count,
        label: attack.dice(count),
        isDisabled: isDisabled || count > available,
      }))}
      selected={selection.dice.value}
      onChoose={(count) => selection.chooseDice(count)}
    />
  );
}
