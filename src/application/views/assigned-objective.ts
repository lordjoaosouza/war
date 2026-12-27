import type { Match, Player } from '#domain/match/match.ts';
import { activeObjective } from '#domain/match/objectives/active-objective.ts';
import type { AssignedObjective } from '../contracts/match-view.ts';

export function assignedObjective(match: Match, player: Player): AssignedObjective {
  const { original, replacement } = activeObjective(match, player);
  return { id: original.id, replacement };
}
