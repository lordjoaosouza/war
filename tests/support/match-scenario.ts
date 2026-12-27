import assert from 'node:assert/strict';
import { ARMY_COLORS } from '#domain/army/army-color.ts';
import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import type { MatchEvent, MatchEventOf } from '#domain/match/match-event.ts';
import { findPlayer } from '#domain/match/match-queries.ts';
import type { Match, Player, PlayerId } from '#domain/match/match.ts';
import { executeOrder } from '#domain/match/orders/execute-order.ts';
import type { Order } from '#domain/match/orders/order.ts';
import { RuleViolationError, type RuleViolation } from '#domain/match/rule-violation.ts';
import { createMatch, type SeatedPlayer } from '#domain/match/setup/create-match.ts';
import type { RandomSource } from '#domain/random/random-source.ts';
import { seededRandom } from './seeded-random.ts';

const PLAYER_NAMES = ['André', 'Beto', 'Caio', 'Davi', 'Edu', 'Fábio'];

export const andre: PlayerId = 'andre';
export const beto: PlayerId = 'beto';
export const caio: PlayerId = 'caio';
export const davi: PlayerId = 'davi';
export const edu: PlayerId = 'edu';
export const fabio: PlayerId = 'fabio';

const PLAYER_IDS = [andre, beto, caio, davi, edu, fabio];

type Holdings = Partial<Record<TerritoryId, readonly [owner: PlayerId, armies: number]>>;

export const seatPlayers = (count: number): SeatedPlayer[] =>
  PLAYER_IDS.slice(0, count).map((id, i) => ({ id, name: PLAYER_NAMES[i], color: ARMY_COLORS[i] }));

export function give(match: Match, owner: PlayerId, territories: readonly TerritoryId[], armies = 1): void {
  for (const territory of territories) match.board[territory] = { owner, armies };
}

export function playerOf(match: Match, id: PlayerId): Player {
  const player = findPlayer(match, id);
  assert.ok(player, `${id} is not in the match`);
  return player;
}

const withoutAccomplishedObjective = (player: Player): void => {
  player.hand = [];
  player.objective = player.id === beto ? 'eliminate-red' : 'empire';
};

export function andresSecondTurn(holdings: Holdings, changes: Partial<Match> = {}, playerCount = 3): Match {
  const { match } = createMatch(seatPlayers(playerCount), seededRandom(7));
  match.players.sort((a, b) => PLAYER_IDS.indexOf(a.id) - PLAYER_IDS.indexOf(b.id));
  match.players.forEach(withoutAccomplishedObjective);
  give(match, beto, TERRITORY_IDS);
  for (const [territory, [owner, armies]] of Object.entries(holdings)) {
    give(match, owner, [territory as TerritoryId], armies);
  }
  return Object.assign(match, {
    currentPlayerIndex: 0,
    round: 2,
    phase: 'attack',
    pool: { free: 0, byContinent: {} },
    ...changes,
  } satisfies Partial<Match>);
}

export const orderFrom = (match: Match, player: PlayerId, order: Order, random: RandomSource = seededRandom(1)) =>
  executeOrder(match, player, order, random);

type ExpectedViolation = RuleViolation['code'] | RuleViolation;

export function assertViolation(action: () => unknown, expected: ExpectedViolation): void {
  assert.throws(action, (error) => {
    assert.ok(error instanceof RuleViolationError, String(error));
    if (typeof expected === 'string') assert.equal(error.violation.code, expected);
    else assert.deepEqual(error.violation, expected);
    return true;
  });
}

export const assertRefused = (match: Match, player: PlayerId, order: Order, expected: ExpectedViolation): void =>
  assertViolation(() => orderFrom(match, player, order), expected);

type EventType = MatchEvent['type'];

export function eventOf<Type extends EventType>(events: readonly MatchEvent[], type: Type): MatchEventOf<Type> {
  const event = events.find((candidate): candidate is MatchEventOf<Type> => candidate.type === type);
  assert.ok(event, `no ${type} among ${events.map((other) => other.type).join(', ')}`);
  return event;
}

export const typesOf = (events: readonly MatchEvent[]): string[] => events.map(({ type }) => type);
