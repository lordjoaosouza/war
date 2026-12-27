import { currentPlayer } from '#domain/match/match-queries.ts';
import type { Match, Phase, Player } from '#domain/match/match.ts';
import { objectiveProgress } from '#domain/match/objectives/objective-status.ts';
import { movableArmies } from '#domain/match/turn/fortification.ts';
import type { ArmiesByTerritory, ObjectiveView, SecretView } from '../contracts/match-view.ts';
import { assignedObjective } from './assigned-objective.ts';

const objectiveView = (match: Match, player: Player): ObjectiveView => ({
  ...assignedObjective(match, player),
  progress: objectiveProgress(match, player),
});

const placedArmies = ({ placements }: Match): ArmiesByTerritory =>
  Object.fromEntries(
    Object.entries(placements).map(([territory, { fromFree, fromContinent }]) => [territory, fromFree + fromContinent]),
  );

export function secretView(match: Match, player: Player): SecretView {
  const isTheirTurn = currentPlayer(match) === player;
  const isPlaying = (phase: Phase): boolean => isTheirTurn && match.phase === phase;
  return {
    hand: [...player.hand],
    objective: objectiveView(match, player),
    placedThisTurn: isPlaying('reinforcement') ? placedArmies(match) : {},
    movable: isPlaying('fortification') ? movableArmies(match, player.id) : {},
    canUndoMovement: isPlaying('fortification') && match.movements.length > 0,
    conqueredThisTurn: isTheirTurn && match.conqueredThisTurn,
  };
}
