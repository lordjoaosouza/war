import assert from 'node:assert/strict';
import { COMPUTER_LEVELS, type ComputerLevel } from '#application/computer/computer-level.ts';
import { ComputerPlayer } from '#application/computer/computer-player.ts';
import { TEMPERAMENTS } from '#application/computer/temperament.ts';
import { matchView } from '#application/views/match-view.ts';
import { secretView } from '#application/views/secret-view.ts';
import { TERRITORY_IDS } from '#domain/board/territories.ts';
import { DECK } from '#domain/cards/card.ts';
import { HAND_LIMIT } from '#domain/cards/trade-value.ts';
import { currentPlayer, findPlayer, isInPlay } from '#domain/match/match-queries.ts';
import type { Match, PlayerId } from '#domain/match/match.ts';
import { executeOrder } from '#domain/match/orders/execute-order.ts';
import type { Order } from '#domain/match/orders/order.ts';
import { passiveOrder } from '#domain/match/passive-play/passive-order.ts';
import { totalArmies } from '#domain/match/reinforcement/reinforcement-pool.ts';
import { createMatch } from '#domain/match/setup/create-match.ts';
import { desertMatch } from '#domain/match/turn/desert-match.ts';
import type { RandomSource } from '#domain/random/random-source.ts';
import { everyoneIsHere } from './attendance.ts';
import { seatPlayers } from './match-scenario.ts';
import { seededRandom } from './seeded-random.ts';

const ROUNDS_BEFORE_STALEMATE = 90;
const TOLERATED_STALEMATES = 0.1;
const PASSIVE_ORDER_ODDS = 40;
const DESERTION_ODDS = 900;
const CHANCE_RESOLUTION = 1_000_000;

export function assertIntegrity(match: Match, context: string): void {
  const cards = [...match.drawPile, ...match.discardPile, ...match.players.flatMap(({ hand }) => hand)];
  assert.equal(cards.length, DECK.length, `${context}: cards were lost or duplicated`);
  assert.equal(new Set(cards).size, DECK.length, `${context}: repeated card`);
  for (const territory of TERRITORY_IDS) {
    const { owner, armies } = match.board[territory];
    const awaitsOccupation = match.occupation?.to === territory;
    assert.ok(Number.isInteger(armies) && (awaitsOccupation ? armies === 0 : armies >= 1), `${context}: ${territory}`);
    assert.equal(findPlayer(match, owner)?.eliminated, false, `${context}: ${territory} belongs to the eliminated`);
  }
  for (const { hand } of match.players) assert.ok(hand.length <= HAND_LIMIT, `${context}: hand too large`);
  assert.ok(match.pool.free >= 0 && totalArmies(match.pool) >= 0, context);
  if (!match.winner) assert.ok(isInPlay(currentPlayer(match)), `${context}: turn of someone who left`);
}

export class ComputerTable {
  private readonly players: ReadonlyMap<PlayerId, ComputerPlayer>;

  constructor({ players }: Match, levels: readonly ComputerLevel[], random: RandomSource) {
    const chance = (): number => random(CHANCE_RESOLUTION) / CHANCE_RESOLUTION;
    const seated = players.map(({ id }, position) => {
      const level = levels[position % levels.length];
      return [id, new ComputerPlayer(TEMPERAMENTS[level], chance)] as const;
    });
    this.players = new Map(seated);
  }

  orderFor(match: Match): Order {
    const player = currentPlayer(match);
    return this.players.get(player.id)!.chooseOrder(
      matchView(match, everyoneIsHere),
      player.id,
      secretView(match, player),
    );
  }
}

function playMatch(playerCount: number, seed: number, withDepartures: boolean): Match {
  const random = seededRandom(seed);
  const { match } = createMatch(seatPlayers(playerCount), random);
  const table = new ComputerTable(match, COMPUTER_LEVELS, random);
  for (let orders = 1; !match.winner && match.round <= ROUNDS_BEFORE_STALEMATE; orders++) {
    const playsForAbsent = withDepartures && random(PASSIVE_ORDER_ODDS) === 0;
    const order = playsForAbsent ? passiveOrder(match) : table.orderFor(match);
    executeOrder(match, currentPlayer(match).id, order, random);
    assertIntegrity(match, `seed ${seed}, order ${orders} (${order.type})`);
    if (!withDepartures || match.winner || random(DESERTION_ODDS) > 0) continue;
    desertMatch(match, match.players[random(playerCount)].id);
    assertIntegrity(match, `seed ${seed}, desertion after order ${orders}`);
  }
  return match;
}

const victoryKind = ({ winner, players }: Match): string => {
  if (winner!.reason !== 'objective') return winner!.reason;
  return players.find(({ id }) => id === winner!.player)!.objective.replace(/^eliminate-.*/, 'elimination');
};

export function assertMatchesEnd(playerCount: number, matchCount: number, withDepartures = false): string {
  const matches = Array.from({ length: matchCount }, (_, i) =>
    playMatch(playerCount, playerCount * 10_000 + i, withDepartures),
  );
  const finished = matches.filter(({ winner }) => winner);
  const stalemates = matchCount - finished.length;
  assert.ok(stalemates <= matchCount * TOLERATED_STALEMATES, `${stalemates} of ${matchCount} matches did not end`);
  const rounds = matches.map(({ round }) => round).toSorted((a, b) => a - b);
  const kinds = Object.entries(Object.groupBy(finished, victoryKind)).map(([kind, won]) => `${kind} ${won!.length}`);
  return `median of ${rounds[matchCount >> 1]} rounds, ${stalemates} stalemates; ${kinds.join(', ')}`;
}
