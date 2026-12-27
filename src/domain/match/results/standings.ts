import { armiesOwnedBy, territoriesOwnedBy } from '../match-queries.ts';
import type { Match, Player, PlayerId } from '../match.ts';

export interface Standing {
  readonly player: PlayerId;
  readonly territories: number;
  readonly armies: number;
}

type Criterion = (player: Player) => number;

const rankingCriteria = (match: Match): readonly Criterion[] => [
  ({ id }) => Number(id === match.winner?.player),
  ({ eliminated }) => Number(!eliminated),
  ({ eliminationOrder }) => eliminationOrder ?? 0,
  ({ id }) => territoriesOwnedBy(match, id).length,
  ({ id }) => armiesOwnedBy(match, id),
];

export function finalStandings(match: Match): Standing[] {
  const criteria = rankingCriteria(match);
  const compare = (a: Player, b: Player): number =>
    criteria.reduce((difference, criterion) => difference || criterion(b) - criterion(a), 0);
  return match.players.toSorted(compare).map(({ id }) => ({
    player: id,
    territories: territoriesOwnedBy(match, id).length,
    armies: armiesOwnedBy(match, id),
  }));
}
