import { findPlayer } from '#domain/match/match-queries.ts';
import type { Match } from '#domain/match/match.ts';
import { matchAwards } from '#domain/match/results/awards.ts';
import { finalStandings } from '#domain/match/results/standings.ts';
import type { CeremonyView } from '../contracts/ceremony-view.ts';
import { CEREMONY_DURATION_MS } from '../pacing/scene-timing.ts';
import { assignedObjective } from './assigned-objective.ts';

export const ceremonyView = (match: Match, startsAt: number): CeremonyView => ({
  reason: match.winner!.reason,
  standings: finalStandings(match).map((standing) => ({
    ...standing,
    objective: assignedObjective(match, findPlayer(match, standing.player)!),
  })),
  awards: matchAwards(match),
  rounds: match.round,
  durationMs: CEREMONY_DURATION_MS,
  endsAt: startsAt + CEREMONY_DURATION_MS,
});
