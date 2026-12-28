import type { BattleFought } from '#domain/match/match-event.ts';
import type { ContinentId } from '#domain/board/continents.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { Phase } from '#domain/match/match.ts';
import type { DescribePerson, Person } from './person.ts';

export interface TurnStepMessages {
  readonly label: string;
  readonly reinforcement: string;
  readonly attack: string;
  readonly fortification: string;
}

export interface BattleMessages {
  readonly versus: string;
  readonly rolling: string;
  readonly dieToRoll: string;
  readonly dieRolling: string;
  summary(battle: BattleFought, describe: DescribePerson): string;
}

export interface WaitingMessages {
  turnOf(name: string): string;
  doing(phase: Phase): string;
  won(winner: Person): string;
  droppedOut(name: string): string;
  readonly turnPassesIn: string;
  playingBefore(names: readonly string[]): string;
  readonly youAreNext: string;
  readonly eliminated: string;
}

export interface ComputersOnlyMessages {
  readonly title: string;
  readonly whatNow: string;
  readonly startAnother: string;
}

export interface CounterMessages {
  readonly decrease: string;
  readonly increase: string;
}

export interface ReinforcementMessages {
  readonly tradeFirst: string;
  tradeIsMandatory(armies: number): string;
  readonly chooseCards: string;
  place(armies: number): string;
  readonly allPlaced: string;
  destinations(anywhere: number, byContinent: readonly (readonly [ContinentId, number])[]): string;
  armiesIn(territory: TerritoryId): string;
  readonly removeOne: string;
  readonly addOne: string;
  readonly placeAll: string;
  readonly all: string;
  readonly howToPlace: string;
  readonly firstRound: string;
  tradeCards(armies: number): string;
  readonly startAttacking: string;
}

export interface AttackMessages {
  readonly chooseOrigin: string;
  readonly howToChooseOrigin: string;
  readonly impossible: string;
  readonly whyImpossible: string;
  readonly fortify: string;
  origin(territory: TerritoryId, armies: number): string;
  readonly chooseTarget: string;
  readonly changeOrigin: string;
  readonly chooseDice: string;
  readonly diceLabel: string;
  dice(count: number): string;
  readonly changeTarget: string;
  readonly attack: string;
  readonly attackAgain: string;
}

export interface OccupationMessages {
  conquered(territory: TerritoryId): string;
  readonly howMany: string;
  conqueredAndHowMany(territory: TerritoryId): string;
}

export interface FortificationMessages {
  readonly question: string;
  readonly howTo: string;
  readonly nothingToMove: string;
  readonly whyNothing: string;
  readonly undo: string;
  origin(territory: TerritoryId, maximum: number): string;
  readonly chooseDestination: string;
  route(from: TerritoryId, to: TerritoryId): string;
  readonly armiesToMove: string;
  readonly all: string;
  readonly changeOrigin: string;
  readonly changeDestination: string;
  move(armies: number): string;
}

export interface TurnMessages {
  readonly endTurn: string;
  readonly steps: TurnStepMessages;
  readonly counter: CounterMessages;
  readonly battle: BattleMessages;
  readonly waiting: WaitingMessages;
  readonly computersOnly: ComputersOnlyMessages;
  readonly reinforcement: ReinforcementMessages;
  readonly attack: AttackMessages;
  readonly occupation: OccupationMessages;
  readonly fortification: FortificationMessages;
}
