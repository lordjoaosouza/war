import type { ArmyColor } from '../../army/army-color.ts';
import type { TerritoryId } from '../../board/territories.ts';
import { DECK } from '../../cards/card.ts';
import type { ObjectiveId } from '../../objectives/objective.ts';
import { shuffle, type RandomSource } from '../../random/random-source.ts';
import type { DealtTerritory, MatchEvent } from '../match-event.ts';
import type { Holding, Match, Player, PlayerId } from '../match.ts';
import { MAXIMUM_PLAYERS, MINIMUM_PLAYERS } from '../match-limits.ts';
import { emptyPool } from '../reinforcement/reinforcement-pool.ts';
import { RuleViolationError } from '../rule-violation.ts';
import { startTurn } from '../turn/start-turn.ts';
import { shuffleObjectives } from './objective-deal.ts';
import { rollOff } from './roll-off.ts';
import { dealTerritories } from './territory-deal.ts';

const ARMIES_PER_DEALT_TERRITORY = 1;

export interface SeatedPlayer {
  readonly id: PlayerId;
  readonly name: string;
  readonly color: ArmyColor;
}

export interface NewMatch {
  readonly match: Match;
  readonly events: MatchEvent[];
}

function requirePlayableTable(table: readonly SeatedPlayer[]): void {
  if (table.length < MINIMUM_PLAYERS || table.length > MAXIMUM_PLAYERS)
    throw new RuleViolationError({ code: 'playerCount', minimum: MINIMUM_PLAYERS, maximum: MAXIMUM_PLAYERS });
  if (new Set(table.map(({ color }) => color)).size !== table.length)
    throw new RuleViolationError({ code: 'repeatedColor' });
}

function inTurnOrder(table: readonly SeatedPlayer[], firstToPlay: PlayerId): SeatedPlayer[] {
  const first = table.findIndex(({ id }) => id === firstToPlay);
  return [...table.slice(first), ...table.slice(0, first)];
}

const createPlayer = ({ id, name, color }: SeatedPlayer, objective: ObjectiveId): Player => ({
  id,
  name,
  color,
  objective,
  hand: [],
  eliminated: false,
  eliminatedBy: null,
  eliminationOrder: null,
  deserted: false,
  statistics: { conquests: 0, attackersRepelled: 0, diceTotal: 0, diceRolled: 0 },
});

function createBoard(deal: readonly DealtTerritory[]): Record<TerritoryId, Holding> {
  const holdings = deal.map(({ territory, player }): [TerritoryId, Holding] => [
    territory,
    { owner: player, armies: ARMIES_PER_DEALT_TERRITORY },
  ]);
  return Object.fromEntries(holdings) as Record<TerritoryId, Holding>;
}

export function createMatch(table: readonly SeatedPlayer[], random: RandomSource): NewMatch {
  requirePlayableTable(table);
  const playerIds = table.map(({ id }) => id);
  const { rounds, winner: dealer } = rollOff(playerIds, random);
  const { deal, firstToPlay } = dealTerritories(playerIds, dealer, random);
  const objectives = shuffleObjectives(table.map(({ color }) => color), random);
  const match: Match = {
    players: inTurnOrder(table, firstToPlay).map((seat, i) => createPlayer(seat, objectives[i])),
    board: createBoard(deal),
    currentPlayerIndex: 0,
    round: 1,
    phase: 'reinforcement',
    pool: emptyPool(),
    placements: {},
    drawPile: shuffle(DECK, random).map(({ id }) => id),
    discardPile: [],
    tradesMade: 0,
    conqueredThisTurn: false,
    occupation: null,
    lastAttack: null,
    movements: [],
    winner: null,
  };
  const events: MatchEvent[] = [
    { type: 'dealerChosen', rounds, dealer },
    { type: 'territoriesDealt', deal },
  ];
  startTurn({ match, events });
  return { match, events };
}
