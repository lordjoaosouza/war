import type { ObjectiveReplacement } from '#domain/match/objectives/active-objective.ts';
import type { ObjectiveProgress } from '#domain/match/objectives/objective-progress.ts';
import { objectiveOf } from '#domain/objectives/objective-catalog.ts';
import type { Objective, ObjectiveId, ObjectiveOfKind } from '#domain/objectives/objective.ts';
import type { NameOf } from './person.ts';

type ProgressOfKind<Kind extends ObjectiveProgress['kind']> = Extract<ObjectiveProgress, { kind: Kind }>;

type ReplacementReason = ObjectiveReplacement['reason'];

type ReplacementFor<Reason extends ReplacementReason> = Extract<ObjectiveReplacement, { reason: Reason }>;

export interface ObjectivePhrases {
  readonly titles: { readonly [Kind in Objective['kind']]: (objective: ObjectiveOfKind<Kind>) => string };
  readonly descriptions: {
    readonly [Kind in Objective['kind']]: (objective: ObjectiveOfKind<Kind>, target: string | null) => string;
  };
  readonly replacements: {
    readonly [Reason in ReplacementReason]: (replacement: ReplacementFor<Reason>, nameOf: NameOf) => string;
  };
  readonly progress: {
    readonly [Kind in ObjectiveProgress['kind']]: (progress: ProgressOfKind<Kind>, nameOf: NameOf) => string;
  };
  tally(current: number, target: number): string;
}

function titleOf<Kind extends Objective['kind']>(
  { titles }: ObjectivePhrases,
  objective: ObjectiveOfKind<Kind>,
): string {
  return titles[objective.kind as Kind](objective);
}

function descriptionOf<Kind extends Objective['kind']>(
  { descriptions }: ObjectivePhrases,
  objective: ObjectiveOfKind<Kind>,
  target: string | null,
): string {
  return descriptions[objective.kind as Kind](objective, target);
}

export const objectiveTitle = (phrases: ObjectivePhrases, id: ObjectiveId): string => titleOf(phrases, objectiveOf(id));

export const objectiveDescription = (phrases: ObjectivePhrases, id: ObjectiveId, target: string | null): string =>
  descriptionOf(phrases, objectiveOf(id), target);

export const describeReplacement = <Reason extends ReplacementReason>(
  { replacements }: ObjectivePhrases,
  replacement: ReplacementFor<Reason>,
  nameOf: NameOf,
): string => replacements[replacement.reason as Reason](replacement, nameOf);

export const describeProgress = <Kind extends ObjectiveProgress['kind']>(
  { progress: labels }: ObjectivePhrases,
  progress: ProgressOfKind<Kind>,
  nameOf: NameOf,
): string => labels[progress.kind as Kind](progress, nameOf);
