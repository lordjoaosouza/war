export interface LobbyMessages {
  readonly host: string;
  readonly you: string;
  readonly offline: string;
  waitingForPlayers(missing: number): string;
}

export interface BoardLobbyMessages {
  readonly firstIsHost: string;
  hostCanStart(host: string): string;
  readonly pointTheCamera: string;
  codeFor(address: string): string;
  readonly sameNetwork: string;
  readonly joinByPhone: string;
  openByAddress(port: string): string;
  readonly addressForPhones: string;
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
  hostIs(host: string): string;
  roomFor(people: number): string;
  readonly youAreHost: string;
  completeTheTable(missing: number): string;
  readonly startWhenReady: string;
  waitingForHost(host: string | null): string;
  readonly startMatch: string;
  readonly yourColor: string;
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
