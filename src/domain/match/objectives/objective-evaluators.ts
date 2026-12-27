import { CONTINENT_IDS, type ContinentId } from '../../board/continents.ts';
import { continentOf, territoriesOf } from '../../board/territories.ts';
import type { EliminationObjective, Objective, ObjectiveOfKind } from '../../objectives/objective.ts';
import { findPlayerByColor, territoriesOwnedBy } from '../match-queries.ts';
import type { Match, Player } from '../match.ts';
import {
  isComplete,
  type ContinentProgress,
  type ObjectiveProgress,
  type TalliedProgress,
} from './objective-progress.ts';

type Assessment<Kind extends Objective['kind'], Result> = (
  match: Match,
  player: Player,
  objective: ObjectiveOfKind<Kind>,
) => Result;

export interface ObjectiveEvaluator<Kind extends Objective['kind']> {
  readonly progress: Assessment<Kind, readonly ObjectiveProgress[]>;
  readonly isAccomplished: Assessment<Kind, boolean>;
}

const accomplishedWhenComplete = <Kind extends Objective['kind']>(
  progress: Assessment<Kind, readonly TalliedProgress[]>,
): ObjectiveEvaluator<Kind> => ({
  progress,
  isAccomplished: (match, player, objective) => progress(match, player, objective).every(isComplete),
});

function continentProgress(match: Match, player: Player, continent: ContinentId, ofChoice: boolean): ContinentProgress {
  const owned = territoriesOwnedBy(match, player.id).filter((territory) => continentOf(territory) === continent);
  return { kind: 'continent', continent, ofChoice, current: owned.length, target: territoriesOf(continent).length };
}

function closestToConquest(options: readonly ContinentProgress[]): ContinentProgress {
  const missing = ({ current, target }: ContinentProgress): number => target - current;
  return options.reduce((closest, option) => (missing(option) < missing(closest) ? option : closest));
}

const continents = accomplishedWhenComplete<'continents'>((match, player, objective) => {
  const required = objective.continents.map((continent) => continentProgress(match, player, continent, false));
  if (!objective.plusAnother) return required;
  const others = CONTINENT_IDS.filter((continent) => !objective.continents.includes(continent));
  return [...required, closestToConquest(others.map((continent) => continentProgress(match, player, continent, true)))];
});

const territories = accomplishedWhenComplete<'territories'>((match, player, { territories: target }) => {
  const owned = territoriesOwnedBy(match, player.id).length;
  return [{ kind: 'territories', current: Math.min(owned, target), target }];
});

const garrisons = accomplishedWhenComplete<'garrisons'>((match, player, { territories: target, armiesEach }) => {
  const garrisoned = territoriesOwnedBy(match, player.id).filter((id) => match.board[id].armies >= armiesEach).length;
  return [{ kind: 'garrisons', armiesEach, current: Math.min(garrisoned, target), target }];
});

const targetOf = (match: Match, { color }: EliminationObjective): Player => findPlayerByColor(match, color)!;

const elimination: ObjectiveEvaluator<'elimination'> = {
  progress(match, _player, objective) {
    const { id } = targetOf(match, objective);
    return [{ kind: 'elimination', player: id, territoriesLeft: territoriesOwnedBy(match, id).length }];
  },
  isAccomplished(match, player, objective) {
    const { eliminated, eliminatedBy } = targetOf(match, objective);
    return eliminated && eliminatedBy === player.id;
  },
};

const EVALUATORS: { readonly [Kind in Objective['kind']]: ObjectiveEvaluator<Kind> } = {
  continents,
  territories,
  garrisons,
  elimination,
};

export const evaluatorFor = <Kind extends Objective['kind']>(kind: Kind): ObjectiveEvaluator<Kind> => EVALUATORS[kind];
