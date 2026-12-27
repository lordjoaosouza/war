import type { Match, Player } from '../match.ts';
import { activeObjective } from './active-objective.ts';
import { evaluatorFor } from './objective-evaluators.ts';
import type { ObjectiveProgress } from './objective-progress.ts';

export function objectiveProgress(match: Match, player: Player): readonly ObjectiveProgress[] {
  const { active } = activeObjective(match, player);
  return evaluatorFor(active.kind).progress(match, player, active);
}

export function hasAccomplishedObjective(match: Match, player: Player): boolean {
  const { active } = activeObjective(match, player);
  return evaluatorFor(active.kind).isAccomplished(match, player, active);
}
