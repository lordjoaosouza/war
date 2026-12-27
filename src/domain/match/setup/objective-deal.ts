import type { ArmyColor } from '../../army/army-color.ts';
import { OBJECTIVES } from '../../objectives/objective-catalog.ts';
import type { ObjectiveId } from '../../objectives/objective.ts';
import { shuffle, type RandomSource } from '../../random/random-source.ts';

export function shuffleObjectives(colorsInPlay: readonly ArmyColor[], random: RandomSource): ObjectiveId[] {
  const eligible = OBJECTIVES.filter(
    (objective) => objective.kind !== 'elimination' || colorsInPlay.includes(objective.color),
  );
  return shuffle(eligible, random).map(({ id }) => id);
}
