import type { Phase } from '#domain/match/match.ts';
import type { TerritoryId } from '#domain/board/territories.ts';

export interface PlayerStatusMessages {
  readonly matchOver: string;
  yourTurn(phase: Phase): string;
}

export interface PlayerTabMessages {
  readonly objective: string;
  readonly cards: string;
  readonly players: string;
}

export interface PlayerMenuMessages {
  readonly rules: string;
  readonly leave: string;
}

export interface OpeningMessages {
  readonly lookAt: string;
  readonly theBoard: string;
  readonly rollOff: string;
  readonly deal: string;
}

export interface PlayerMapMessages {
  readonly opening: string;
  readonly zoomIn: string;
  readonly zoomOut: string;
  readonly unavailable: string;
  readonly retry: string;
  readonly territoriesToTap: string;
}

export interface ObjectiveSheetMessages {
  readonly title: string;
  readonly reveal: string;
  readonly privacy: string;
  readonly howToWin: string;
  readonly whenEliminated: string;
}

export interface HandSheetMessages {
  title(cards: number): string;
  readonly empty: string;
  readonly yours: string;
  readonly yoursAloud: string;
  readonly anySymbol: string;
  readonly notNow: string;
  tradeFor(armies: number): string;
  readonly chooseThree: string;
  alsoReinforces(territories: readonly TerritoryId[]): string;
  explanation(nextTradeValue: number): string;
}

export interface PlayersSheetMessages {
  readonly title: string;
  readonly territories: string;
  readonly armies: string;
  readonly cards: string;
  readonly deserted: string;
  readonly absent: string;
  readonly playing: string;
  readonly you: string;
  standing(round: number, nextTradeValue: number): string;
  readonly continentBonus: string;
  readonly leaveWarning: string;
  readonly keepPlaying: string;
  readonly leaveMatch: string;
  readonly endWarning: string;
  readonly endMatch: string;
}

export interface PlayerMessages {
  readonly joining: string;
  readonly serverSilent: string;
  readonly connectionLost: string;
  readonly yourTurn: string;
  readonly close: string;
  readonly status: PlayerStatusMessages;
  readonly tabs: PlayerTabMessages;
  readonly menu: PlayerMenuMessages;
  readonly opening: OpeningMessages;
  readonly map: PlayerMapMessages;
  readonly objectiveSheet: ObjectiveSheetMessages;
  readonly handSheet: HandSheetMessages;
  readonly playersSheet: PlayersSheetMessages;
}
