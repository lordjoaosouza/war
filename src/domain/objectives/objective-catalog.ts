import { ARMY_COLORS } from '../army/army-color.ts';
import type { ContinentId } from '../board/continents.ts';
import type {
  ContinentsObjective,
  ContinentsObjectiveId,
  EliminationObjective,
  GarrisonsObjective,
  Objective,
  ObjectiveId,
  TerritoriesObjective,
} from './objective.ts';

const bothContinents = (id: ContinentsObjectiveId, continents: readonly ContinentId[]): ContinentsObjective => ({
  kind: 'continents',
  id,
  continents,
  plusAnother: false,
});

const bothAndAnother = (id: ContinentsObjectiveId, continents: readonly ContinentId[]): ContinentsObjective => ({
  ...bothContinents(id, continents),
  plusAnother: true,
});

export const EMPIRE: TerritoriesObjective = { kind: 'territories', id: 'empire', territories: 24 };

const GARRISON: GarrisonsObjective = { kind: 'garrisons', id: 'garrison', territories: 18, armiesEach: 2 };

const ELIMINATIONS = ARMY_COLORS.map(
  (color): EliminationObjective => ({ kind: 'elimination', id: `eliminate-${color}`, color }),
);

export const OBJECTIVES: readonly Objective[] = [
  bothContinents('asia-southAmerica', ['asia', 'southAmerica']),
  bothContinents('asia-africa', ['asia', 'africa']),
  bothContinents('northAmerica-africa', ['northAmerica', 'africa']),
  bothContinents('northAmerica-oceania', ['northAmerica', 'oceania']),
  bothAndAnother('europe-oceania-another', ['europe', 'oceania']),
  bothAndAnother('europe-southAmerica-another', ['europe', 'southAmerica']),
  EMPIRE,
  GARRISON,
  ...ELIMINATIONS,
];

const objectivesById = new Map(OBJECTIVES.map((objective) => [objective.id, objective]));

export const objectiveOf = (id: ObjectiveId): Objective => objectivesById.get(id)!;
