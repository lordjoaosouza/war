import type { PlayerView } from '#application/contracts/match-view.ts';
import type { PlayerId } from '#domain/match/match.ts';
import { objectiveOf } from '#domain/objectives/objective-catalog.ts';
import type { ObjectiveId } from '#domain/objectives/objective.ts';
import { objectiveDescription } from '../../../i18n/messages/objective-phrases.ts';
import { messages } from './i18n.ts';

function targetName(id: ObjectiveId, holder: PlayerId, players: readonly PlayerView[]): string | null {
  const objective = objectiveOf(id);
  if (objective.kind !== 'elimination') return null;
  const target = players.find(({ color }) => color === objective.color);
  return target && target.id !== holder ? target.name : null;
}

export const describeObjective = (id: ObjectiveId, holder: PlayerId, players: readonly PlayerView[]): string =>
  objectiveDescription(messages.value.objectives, id, targetName(id, holder, players));
