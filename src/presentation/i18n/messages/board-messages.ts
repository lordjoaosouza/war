import type { ContinentId } from '#domain/board/continents.ts';
import type { TerritoryId } from '#domain/board/territories.ts';

export interface ScoreboardMessages {
  readonly label: string;
  round(round: number): string;
  readonly nextTrade: string;
  readonly left: string;
  placing(armiesLeft: number): string;
  readonly attacking: string;
  occupying(territory: TerritoryId): string;
  readonly fortifying: string;
  readonly won: string;
}

export interface RollOffMessages {
  readonly question: string;
  dealer(name: string, value: number): string;
  tie(value: number): string;
  readonly dealing: string;
}

export interface DuelMessages {
  attacksFrom(territory: TerritoryId): string;
  defends(territory: TerritoryId): string;
  readonly tie: string;
  conquered(attacker: string, territory: TerritoryId): string;
}

export interface TradeSceneMessages {
  title(name: string): string;
  readonly reinforcedHere: string;
}

export interface AnnouncementMessages {
  readonly turn: string;
  conquers(name: string): string;
  loses(name: string): string;
  bonusGained(armies: number): string;
  bonusLost(armies: number): string;
  readonly eliminated: string;
  cardsInherited(heir: string, cards: number, previousOwner: string): string;
  eliminatedBy(name: string): string;
  readonly objectivesDealt: string;
  readonly objectivesHint: string;
}

export interface TurnIncome {
  readonly isFirstRound: boolean;
  readonly total: number;
  readonly territories: number;
  readonly territoryArmies: number;
  readonly bonuses: readonly (readonly [ContinentId, number])[];
}

export interface BoardAbsenceMessages {
  droppedOut(name: string): string;
  readonly turnPassesIn: string;
  returnAt(address: string): string;
}

export interface BoardSettingsMessages {
  readonly clickForSound: string;
  readonly soundOn: string;
  readonly soundOff: string;
  readonly fullScreen: string;
  readonly exitFullScreen: string;
}

export interface BoardMessages {
  readonly documentTitle: string;
  readonly unsupported: string;
  readonly connectionLost: string;
  readonly scoreboard: ScoreboardMessages;
  readonly rollOff: RollOffMessages;
  readonly duel: DuelMessages;
  readonly trade: TradeSceneMessages;
  readonly announcements: AnnouncementMessages;
  income(income: TurnIncome): string;
  readonly absence: BoardAbsenceMessages;
  readonly settings: BoardSettingsMessages;
}
