export interface LobbyMessages {
  readonly host: string;
  readonly you: string;
  readonly offline: string;
  waitingForPlayers(missing: number): string;
}

export interface BoardLobbyMessages {
  readonly firstIsHost: string;
  hostCanStart(host: string): string;
  readonly howToJoin: string;
  codeFor(address: string): string;
  readonly publicLinkOff: string;
}

export interface JoinFormMessages {
  readonly yourName: string;
  readonly armyColor: string;
  takenColor(color: string, owner: string): string;
  roomFull(maximum: number): string;
}

export interface PlayerLobbyMessages {
  readonly joinRoom: string;
  readonly firstToArrive: string;
  hostAndSeats(host: string, taken: number, total: number): string;
  readonly youAreHost: string;
  readonly startWhenReady: string;
  waitingForHost(host: string | null): string;
  readonly startMatch: string;
  readonly yourColor: string;
  readonly leaveRoom: string;
  readonly invite: string;
  readonly linkCopied: string;
}

export interface LateArrivalMessages {
  matchRunning(round: number): string;
  readonly isItYou: string;
  returnAs(name: string): string;
  readonly everyoneIsTold: string;
  readonly atTheTable: string;
}
