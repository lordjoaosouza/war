import type { VictoryReason } from '#domain/match/match.ts';
import type { Award } from '#domain/match/results/awards.ts';
import type { Standing } from '#domain/match/results/standings.ts';
import type { AssignedObjective } from './match-view.ts';

export interface CeremonyStanding extends Standing {
  readonly objective: AssignedObjective;
}

export interface CeremonyView {
  readonly reason: VictoryReason;
  readonly standings: readonly CeremonyStanding[];
  readonly awards: readonly Award[];
  readonly rounds: number;
  readonly durationMs: number;
  readonly endsAt: number;
}
