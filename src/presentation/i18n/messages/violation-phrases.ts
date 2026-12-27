import type { ViolationCode, ViolationOf } from '#application/contracts/violation.ts';
import type { NameOf } from './person.ts';

export type ViolationPhrases = {
  readonly [Code in ViolationCode]: (violation: ViolationOf<Code>, nameOf: NameOf) => string;
};

export const describeViolation = <Code extends ViolationCode>(
  phrases: ViolationPhrases,
  violation: ViolationOf<Code>,
  nameOf: NameOf,
): string => phrases[violation.code as Code](violation, nameOf);
