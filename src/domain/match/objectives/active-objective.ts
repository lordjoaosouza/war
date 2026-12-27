import { EMPIRE, objectiveOf } from '../../objectives/objective-catalog.ts';
import type { EliminationObjective, Objective } from '../../objectives/objective.ts';
import { findPlayerByColor } from '../match-queries.ts';
import type { Match, Player, PlayerId } from '../match.ts';

export type ObjectiveReplacement =
  | { readonly reason: 'ownColor' }
  | { readonly reason: 'colorNotPlaying' }
  | { readonly reason: 'eliminatedByAnother'; readonly by: PlayerId | null };

export interface ActiveObjective {
  readonly original: Objective;
  readonly active: Objective;
  readonly replacement: ObjectiveReplacement | null;
}

function replacementFor(match: Match, player: Player, { color }: EliminationObjective): ObjectiveReplacement | null {
  const target = findPlayerByColor(match, color);
  if (!target) return { reason: 'colorNotPlaying' };
  if (target.id === player.id) return { reason: 'ownColor' };
  if (target.eliminated && target.eliminatedBy !== player.id)
    return { reason: 'eliminatedByAnother', by: target.eliminatedBy };
  return null;
}

export function activeObjective(match: Match, player: Player): ActiveObjective {
  const original = objectiveOf(player.objective);
  const replacement = original.kind === 'elimination' ? replacementFor(match, player, original) : null;
  return { original, active: replacement ? EMPIRE : original, replacement };
}
